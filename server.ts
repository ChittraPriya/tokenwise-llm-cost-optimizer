import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { calculateOptimizationReport } from './src/shared/calculator.ts';
import { LLM_MODELS, PROVIDERS, getModelById } from './src/shared/models.ts';
import type { ExtractedWorkloadDraft, OptimizationReport } from './src/shared/types.ts';
import { analyzeIntakeRequestSchema, optimizeRequestSchema } from './src/shared/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REPORTS_DIR = path.resolve(__dirname, 'data');
const REPORTS_FILE = path.join(REPORTS_DIR, 'reports.json');

const reportStore = new Map<string, OptimizationReport>();

function loadPersistedReports(): void {
  try {
    if (fs.existsSync(REPORTS_FILE)) {
      const raw = fs.readFileSync(REPORTS_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Record<string, OptimizationReport>;
      for (const [id, report] of Object.entries(parsed)) {
        reportStore.set(id, report);
      }
    }
  } catch {
    // Non-fatal: continue with empty in-memory store
  }
}

function persistReports(): void {
  try {
    if (!fs.existsSync(REPORTS_DIR)) {
      fs.mkdirSync(REPORTS_DIR, { recursive: true });
    }
    const obj: Record<string, OptimizationReport> = {};
    for (const [id, report] of reportStore.entries()) {
      obj[id] = report;
    }
    fs.writeFileSync(REPORTS_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only environments
  }
}

function stripEmails(text: string): string {
  return text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[redacted]');
}

loadPersistedReports();

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/models', (_req, res) => {
  res.json({
    providers: PROVIDERS,
    models: LLM_MODELS,
  });
});

app.post('/api/optimize', (req, res) => {
  const parsed = optimizeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      issues: parsed.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  const reportId = `tw-${crypto.randomBytes(4).toString('hex')}`;
  const report = calculateOptimizationReport(
    parsed.data.workloads,
    parsed.data.reportName || 'LLM Cost Optimization Report',
    reportId,
    'backend'
  );

  return res.json(report);
});

app.post('/api/reports', (req, res) => {
  const parsed = optimizeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid report payload',
      issues: parsed.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  const reportId = `rpt-${crypto.randomBytes(4).toString('hex')}`;
  const sanitizedWorkloads = parsed.data.workloads.map((w) => ({
    ...w,
    name: stripEmails(w.name),
  }));
  const sanitizedReportName = stripEmails(
    parsed.data.reportName || 'Shared LLM Cost Optimization Report'
  );

  const report = calculateOptimizationReport(
    sanitizedWorkloads,
    sanitizedReportName,
    reportId,
    'backend'
  );

  reportStore.set(reportId, report);
  persistReports();

  return res.status(201).json({
    id: reportId,
    report,
  });
});

app.get('/api/reports/:id', (req, res) => {
  const { id } = req.params;
  const report = reportStore.get(id);
  if (!report) {
    return res.status(404).json({
      error: 'Report not found. It may have expired or the link is incomplete.',
    });
  }
  return res.json(report);
});

app.post('/api/analyze-workload', async (req, res) => {
  const parsed = analyzeIntakeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid workload description',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error:
        'AI workload extraction requires GEMINI_API_KEY to be configured in Settings > Secrets. You can switch to manual input in the Workload Calculator at any time.',
    });
  }

  const modelCatalogSummary = LLM_MODELS.map(
    (m) => `${m.id} (provider: ${m.provider}, name: ${m.name})`
  ).join('\n');

  const systemInstruction = `You are a technical LLM infrastructure analyst for TokenWise.
Extract structured workload parameters from the user's natural-language description.
Choose the closest matching provider and modelId from this exact catalog:
${modelCatalogSummary}

Rules:
- Never fabricate confidence or pretend exact metrics if the user omitted them; instead estimate reasonable engineering defaults for omitted numbers and list every estimated/inferred field key in "inferredFields".
- Valid provider values: "openai", "anthropic", "google", "deepseek", "mistral", "groq".
- Valid taskType values: "chat", "classification", "summarization", "code", "rag", "agentic".
- Valid qualityRequirement values: "frontier", "balanced", "cheapest".
- repeatedPrefixPct and batchEligiblePct must be integers between 0 and 100.
- monthlyRequests, avgInputTokens, avgOutputTokens must be positive integers.`;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: parsed.data.description,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            workloads: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  provider: { type: 'string' },
                  modelId: { type: 'string' },
                  monthlyRequests: { type: 'integer' },
                  avgInputTokens: { type: 'integer' },
                  avgOutputTokens: { type: 'integer' },
                  taskType: { type: 'string' },
                  qualityRequirement: { type: 'string' },
                  repeatedPrefixPct: { type: 'integer' },
                  batchEligiblePct: { type: 'integer' },
                  inferredFields: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  confidenceNotes: { type: 'string' },
                },
                required: [
                  'name',
                  'provider',
                  'modelId',
                  'monthlyRequests',
                  'avgInputTokens',
                  'avgOutputTokens',
                  'taskType',
                  'qualityRequirement',
                  'repeatedPrefixPct',
                  'batchEligiblePct',
                  'inferredFields',
                  'confidenceNotes',
                ],
              },
            },
          },
          required: ['workloads'],
        },
      },
    });

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      return res.status(502).json({
        error: 'The AI extractor returned an empty response. Please try again or use manual entry.',
      });
    }

    const result = JSON.parse(jsonStr) as { workloads?: ExtractedWorkloadDraft[] };
    const rawList = Array.isArray(result.workloads) ? result.workloads : [];

    if (rawList.length === 0) {
      return res.status(422).json({
        error:
          'Could not identify an LLM workload from that description. Include details like model used, request volume, or task type.',
      });
    }

    // Normalize extracted modelId / provider against catalog
    const normalized: ExtractedWorkloadDraft[] = rawList.map((item, idx) => {
      const matchedModel = getModelById(item.modelId) ?? LLM_MODELS[0];
      return {
        name: stripEmails(item.name || `Extracted Workload ${idx + 1}`),
        provider: matchedModel.provider,
        modelId: matchedModel.id,
        monthlyRequests: Math.max(1, Math.round(Number(item.monthlyRequests) || 100000)),
        avgInputTokens: Math.max(1, Math.round(Number(item.avgInputTokens) || 1200)),
        avgOutputTokens: Math.max(1, Math.round(Number(item.avgOutputTokens) || 350)),
        taskType: ['chat', 'classification', 'summarization', 'code', 'rag', 'agentic'].includes(
          item.taskType
        )
          ? item.taskType
          : 'chat',
        qualityRequirement: ['frontier', 'balanced', 'cheapest'].includes(item.qualityRequirement)
          ? item.qualityRequirement
          : 'balanced',
        repeatedPrefixPct: Math.min(100, Math.max(0, Math.round(Number(item.repeatedPrefixPct) || 0))),
        batchEligiblePct: Math.min(100, Math.max(0, Math.round(Number(item.batchEligiblePct) || 0))),
        inferredFields: Array.isArray(item.inferredFields) ? item.inferredFields : [],
        confidenceNotes: item.confidenceNotes || 'Review inferred fields before calculating.',
      };
    });

    return res.json({ workloads: normalized });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected extraction error';
    return res.status(500).json({
      error: `AI extraction failed: ${message}. You can retry or enter your workload manually.`,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TokenWise server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

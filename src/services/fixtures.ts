import type { WorkloadInput } from '../shared/types';
import { calculateOptimizationReport } from '../shared/calculator';

/**
 * Clearly labeled development/benchmark starter presets.
 * Never used as silent live dashboard outputs — only loaded when the user
 * explicitly clicks a preset or views the Landing Page interactive benchmark preview.
 */
export const STARTER_WORKLOAD_PRESETS: Array<{
  label: string;
  summary: string;
  workloads: WorkloadInput[];
}> = [
  {
    label: 'B2B SaaS Copilot + Support Stack',
    summary: '3 production workloads (~$7.4K/mo baseline)',
    workloads: [
      {
        id: 'preset-support-rag',
        name: 'Customer Support RAG Assistant',
        provider: 'openai',
        modelId: 'openai-gpt-4o',
        monthlyRequests: 450000,
        avgInputTokens: 2400,
        avgOutputTokens: 320,
        taskType: 'rag',
        qualityRequirement: 'balanced',
        repeatedPrefixPct: 65,
        batchEligiblePct: 0,
      },
      {
        id: 'preset-ticket-triage',
        name: 'Support Ticket Classification & Tagging',
        provider: 'anthropic',
        modelId: 'anthropic-claude-3.7-sonnet',
        monthlyRequests: 600000,
        avgInputTokens: 900,
        avgOutputTokens: 120,
        taskType: 'classification',
        qualityRequirement: 'cheapest',
        repeatedPrefixPct: 45,
        batchEligiblePct: 70,
      },
      {
        id: 'preset-nightly-digest',
        name: 'Nightly Account Call Summarizer',
        provider: 'openai',
        modelId: 'openai-gpt-4o',
        monthlyRequests: 120000,
        avgInputTokens: 4500,
        avgOutputTokens: 600,
        taskType: 'summarization',
        qualityRequirement: 'balanced',
        repeatedPrefixPct: 30,
        batchEligiblePct: 90,
      },
    ],
  },
  {
    label: 'Developer Code Review Pipeline',
    summary: 'High-context code & agentic workflows',
    workloads: [
      {
        id: 'preset-pr-review',
        name: 'Automated PR Security & Diff Reviewer',
        provider: 'anthropic',
        modelId: 'anthropic-claude-3.7-sonnet',
        monthlyRequests: 85000,
        avgInputTokens: 6000,
        avgOutputTokens: 850,
        taskType: 'code',
        qualityRequirement: 'frontier',
        repeatedPrefixPct: 50,
        batchEligiblePct: 40,
      },
      {
        id: 'preset-doc-qa',
        name: 'Internal Engineering Docs Q&A',
        provider: 'openai',
        modelId: 'openai-gpt-4.1',
        monthlyRequests: 180000,
        avgInputTokens: 3200,
        avgOutputTokens: 400,
        taskType: 'rag',
        qualityRequirement: 'balanced',
        repeatedPrefixPct: 70,
        batchEligiblePct: 0,
      },
    ],
  },
  {
    label: 'Lean Startup Classifier',
    summary: 'Small volume example showing honest low-savings check',
    workloads: [
      {
        id: 'preset-lean-tagger',
        name: 'Email Intent Classifier',
        provider: 'openai',
        modelId: 'openai-gpt-4o-mini',
        monthlyRequests: 50000,
        avgInputTokens: 500,
        avgOutputTokens: 60,
        taskType: 'classification',
        qualityRequirement: 'cheapest',
        repeatedPrefixPct: 20,
        batchEligiblePct: 30,
      },
    ],
  },
];

export const AI_INTAKE_EXAMPLE_PROMPTS: Array<{
  title: string;
  prompt: string;
}> = [
  {
    title: 'Support RAG + Ticket Triage',
    prompt:
      'We run a customer support RAG chatbot on GPT-4o handling about 450,000 chats a month. Average prompts are 2,400 input tokens (mostly a 65% repeated system prompt and FAQ context) and 320 output tokens. Good enough quality is fine as long as answers stay grounded. We also classify 600,000 tickets/month with Claude 3.7 Sonnet (900 input, 120 output tokens) and 70% can run in overnight batches.',
  },
  {
    title: 'Engineering PR & Code Agent',
    prompt:
      'Our developer platform uses Claude 3.7 Sonnet for automated pull request code reviews at 85,000 runs per month, averaging 6,000 input tokens and 850 output tokens. Quality must stay frontier. Roughly 50% of the prompt is a shared repo guidelines prefix, and 40% of reviews are non-blocking nightly scans.',
  },
  {
    title: 'Contract Summarization Batch',
    prompt:
      'We summarize legal and vendor PDFs using GPT-4o for 120,000 documents per month, ~4,500 input tokens and 600 output tokens each. Users receive digests by morning so 90% is batch-eligible, and good enough quality works well.',
  },
];

export const LANDING_BENCHMARK_PREVIEW = calculateOptimizationReport(
  STARTER_WORKLOAD_PRESETS[0].workloads,
  'Sample Benchmark Preview (Illustrative Workload)',
  'sample-benchmark',
  'local-engine'
);

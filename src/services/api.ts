import type {
  ExtractedWorkloadDraft,
  OptimizationReport,
  WorkloadInput,
} from '../shared/types';
import { calculateOptimizationReport } from '../shared/calculator';

export async function runOptimization(
  workloads: WorkloadInput[],
  reportName?: string
): Promise<OptimizationReport> {
  const response = await fetch('/api/optimize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workloads, reportName }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || 'Failed to calculate optimization report');
  }

  return (await response.json()) as OptimizationReport;
}

export async function analyzeWorkloadWithAI(
  description: string
): Promise<{ workloads: ExtractedWorkloadDraft[] }> {
  const response = await fetch('/api/analyze-workload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to extract workload from description');
  }

  return data as { workloads: ExtractedWorkloadDraft[] };
}

export async function createShareableReport(
  workloads: WorkloadInput[],
  reportName: string
): Promise<{ id: string; report: OptimizationReport }> {
  const response = await fetch('/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workloads, reportName }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || 'Failed to publish shareable report');
  }

  return (await response.json()) as { id: string; report: OptimizationReport };
}

export async function fetchPublicReport(
  id: string,
  fallbackEncodedPayload?: string | null
): Promise<OptimizationReport> {
  const response = await fetch(`/api/reports/${encodeURIComponent(id)}`);
  if (response.ok) {
    return (await response.json()) as OptimizationReport;
  }

  // Optional URL-encoded payload fallback for stateless shared links
  if (fallbackEncodedPayload) {
    try {
      const json = decodeURIComponent(escape(atob(fallbackEncodedPayload)));
      const parsed = JSON.parse(json) as {
        workloads: WorkloadInput[];
        reportName: string;
      };
      if (Array.isArray(parsed.workloads) && parsed.workloads.length > 0) {
        return calculateOptimizationReport(
          parsed.workloads,
          parsed.reportName || 'Shared Optimization Report',
          id,
          'local-engine'
        );
      }
    } catch {
      // Fall through to error
    }
  }

  const errBody = await response.json().catch(() => ({}));
  throw new Error(errBody.error || 'Public report could not be found');
}

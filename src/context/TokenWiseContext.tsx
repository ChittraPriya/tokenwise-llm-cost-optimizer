import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { OptimizationReport, WorkloadInput } from '../shared/types';
import { runOptimization } from '../services/api';
import { STARTER_WORKLOAD_PRESETS } from '../services/fixtures';

const STORAGE_WORKLOADS_KEY = 'tokenwise.workloads.v1';
const STORAGE_REPORT_NAME_KEY = 'tokenwise.reportName.v1';
const STORAGE_LAST_REPORT_KEY = 'tokenwise.lastReport.v1';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface TokenWiseContextValue {
  workloads: WorkloadInput[];
  setWorkloads: React.Dispatch<React.SetStateAction<WorkloadInput[]>>;
  reportName: string;
  setReportName: (name: string) => void;
  report: OptimizationReport | null;
  setReport: React.Dispatch<React.SetStateAction<OptimizationReport | null>>;
  isCalculating: boolean;
  calculationError: string | null;
  calculateAndSaveReport: (customWorkloads?: WorkloadInput[], customName?: string) => Promise<OptimizationReport | null>;
  loadPreset: (presetIndex: number) => void;
  resetWorkloads: () => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const TokenWiseContext = createContext<TokenWiseContextValue | null>(null);

const DEFAULT_WORKLOAD: WorkloadInput = {
  id: 'wl-initial-1',
  name: 'Primary Production Assistant',
  provider: 'openai',
  modelId: 'openai-gpt-4o',
  monthlyRequests: 250000,
  avgInputTokens: 1800,
  avgOutputTokens: 350,
  taskType: 'rag',
  qualityRequirement: 'balanced',
  repeatedPrefixPct: 60,
  batchEligiblePct: 20,
};

export function TokenWiseProvider({ children }: { children: React.ReactNode }) {
  const [workloads, setWorkloads] = useState<WorkloadInput[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_WORKLOADS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkloadInput[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [DEFAULT_WORKLOAD];
  });

  const [reportName, setReportName] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_REPORT_NAME_KEY) || 'Production LLM Optimization Audit';
    } catch {
      return 'Production LLM Optimization Audit';
    }
  });

  const [report, setReport] = useState<OptimizationReport | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LAST_REPORT_KEY);
      if (saved) return JSON.parse(saved) as OptimizationReport;
    } catch {
      // Ignore storage errors
    }
    return null;
  });

  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationError, setCalculationError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WORKLOADS_KEY, JSON.stringify(workloads));
    } catch {
      // Ignore
    }
  }, [workloads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REPORT_NAME_KEY, reportName);
    } catch {
      // Ignore
    }
  }, [reportName]);

  useEffect(() => {
    if (!report) return;
    try {
      localStorage.setItem(STORAGE_LAST_REPORT_KEY, JSON.stringify(report));
    } catch {
      // Ignore
    }
  }, [report]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const calculateAndSaveReport = useCallback(
    async (customWorkloads?: WorkloadInput[], customName?: string) => {
      const targetWorkloads = customWorkloads ?? workloads;
      const targetName = customName ?? reportName;
      setIsCalculating(true);
      setCalculationError(null);
      try {
        const result = await runOptimization(targetWorkloads, targetName);
        setReport(result);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to calculate optimization report';
        setCalculationError(message);
        pushToast({ type: 'error', title: 'Calculation error', message });
        return null;
      } finally {
        setIsCalculating(false);
      }
    },
    [workloads, reportName, pushToast]
  );

  const loadPreset = useCallback(
    (presetIndex: number) => {
      const preset = STARTER_WORKLOAD_PRESETS[presetIndex];
      if (!preset) return;
      setWorkloads(preset.workloads.map((w) => ({ ...w })));
      setReportName(preset.label);
      pushToast({
        type: 'info',
        title: `Loaded "${preset.label}"`,
        message: 'Review parameters or click Calculate Savings to generate your report.',
      });
    },
    [pushToast]
  );

  const resetWorkloads = useCallback(() => {
    setWorkloads([
      {
        ...DEFAULT_WORKLOAD,
        id: `wl-${Date.now()}`,
      },
    ]);
    pushToast({ type: 'info', title: 'Calculator reset to default workload' });
  }, [pushToast]);

  return (
    <TokenWiseContext.Provider
      value={{
        workloads,
        setWorkloads,
        reportName,
        setReportName,
        report,
        setReport,
        isCalculating,
        calculationError,
        calculateAndSaveReport,
        loadPreset,
        resetWorkloads,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </TokenWiseContext.Provider>
  );
}

export function useTokenWise(): TokenWiseContextValue {
  const ctx = useContext(TokenWiseContext);
  if (!ctx) {
    throw new Error('useTokenWise must be used inside TokenWiseProvider');
  }
  return ctx;
}

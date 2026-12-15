import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppSidebar } from '../components/AppSidebar';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { WorkloadCard } from '../components/WorkloadCard';
import { useTokenWise } from '../context/TokenWiseContext';
import { STARTER_WORKLOAD_PRESETS } from '../services/fixtures';
import { estimateWorkloadQuick } from '../shared/calculator';
import type { WorkloadInput } from '../shared/types';
import { workloadInputSchema } from '../shared/validation';

export const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    workloads,
    setWorkloads,
    reportName,
    setReportName,
    calculateAndSaveReport,
    isCalculating,
    loadPreset,
    resetWorkloads,
    pushToast,
  } = useTokenWise();

  const [validationErrors, setValidationErrors] = useState<
    Record<string, Record<string, string>>
  >({});

  const liveAggregate = useMemo(() => {
    return workloads.reduce(
      (acc, w) => {
        const est = estimateWorkloadQuick(w);
        return {
          current: acc.current + est.currentMonthlyCost,
          savings: acc.savings + est.estimatedSavings,
        };
      },
      { current: 0, savings: 0 }
    );
  }, [workloads]);

  const handleAddWorkload = () => {
    const newWorkload: WorkloadInput = {
      id: `wl-${Date.now()}`,
      name: `LLM Workload ${workloads.length + 1}`,
      provider: 'anthropic',
      modelId: 'anthropic-claude-3.7-sonnet',
      monthlyRequests: 150000,
      avgInputTokens: 1500,
      avgOutputTokens: 300,
      taskType: 'classification',
      qualityRequirement: 'balanced',
      repeatedPrefixPct: 40,
      batchEligiblePct: 50,
    };
    setWorkloads((prev) => [...prev, newWorkload]);
  };

  const handleUpdateWorkload = (id: string, updated: WorkloadInput) => {
    setWorkloads((prev) => prev.map((w) => (w.id === id ? updated : w)));
    setValidationErrors((prev) => {
      if (!prev[id]) return prev;
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleRemoveWorkload = (id: string) => {
    if (workloads.length <= 1) return;
    setWorkloads((prev) => prev.filter((w) => w.id !== id));
  };

  const handleCalculate = async () => {
    const nextErrors: Record<string, Record<string, string>> = {};
    let hasError = false;

    for (const w of workloads) {
      const parsed = workloadInputSchema.safeParse(w);
      if (!parsed.success) {
        hasError = true;
        const fieldMap: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] || 'form');
          fieldMap[key] = issue.message;
        }
        nextErrors[w.id] = fieldMap;
      }
    }

    setValidationErrors(nextErrors);
    if (hasError) {
      pushToast({
        type: 'error',
        title: 'Check highlighted workload fields',
        message: 'Correct invalid token or percentage entries before calculating.',
      });
      return;
    }

    const result = await calculateAndSaveReport(workloads, reportName);
    if (result) {
      pushToast({
        type: 'success',
        title: 'Optimization report generated',
        message: `Detected $${result.summary.monthlySavings.toLocaleString('en-US', {
          maximumFractionDigits: 0,
        })}/mo in potential savings.`,
      });
      navigate('/dashboard');
    }
  };

  return (
    <AppSidebar
      pageTitle="Workload Calculator"
      headerActions={
        <>
          <GradientButton variant="secondary" size="sm" onClick={() => navigate('/intake')}>
            <Sparkles className="w-3.5 h-3.5 text-[#21C8E8]" aria-hidden="true" />
            <span className="hidden sm:inline">Describe with AI</span>
          </GradientButton>
          <GradientButton size="sm" loading={isCalculating} onClick={handleCalculate}>
            Calculate savings
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </GradientButton>
        </>
      }
    >
      <div className="space-y-6">
        {/* Intro + Report Title */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF]">
              Configure your LLM workloads
            </h2>
            <p className="text-sm text-[#A7B4CC] leading-relaxed">
              Add each production AI feature below. Changes auto-save locally while our backend
              computes exact routing, caching, and batch savings.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="report-name-input" className="block text-xs font-medium text-[#A7B4CC] mb-1.5">
              Report name
            </label>
            <input
              id="report-name-input"
              type="text"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              className="w-full h-11 rounded-[12px] bg-[#0D1428] border border-white/12 px-3.5 text-sm text-[#F4F7FF] focus:border-[#21C8E8]"
            />
          </div>
        </div>

        {/* Starter Presets Strip */}
        <GlassCard padding="sm" className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="text-xs text-[#A7B4CC]">
            <span className="font-semibold text-[#F4F7FF]">Example presets:</span>{' '}
            Load realistic production numbers to test the engine
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {STARTER_WORKLOAD_PRESETS.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => loadPreset(idx)}
                className="px-3 py-1.5 rounded-[10px] bg-[#0D1428] border border-white/10 text-xs font-medium text-[#A7B4CC] hover:text-[#F4F7FF] hover:border-[#21C8E8]/45 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={resetWorkloads}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] text-xs text-[#71809D] hover:text-[#F4F7FF] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset
            </button>
          </div>
        </GlassCard>

        {/* Workload Rows */}
        <div className="space-y-5">
          {workloads.map((workload, index) => (
            <WorkloadCard
              key={workload.id}
              workload={workload}
              index={index}
              canRemove={workloads.length > 1}
              errors={validationErrors[workload.id]}
              onChange={(updated) => handleUpdateWorkload(workload.id, updated)}
              onRemove={() => handleRemoveWorkload(workload.id)}
            />
          ))}
        </div>

        {/* Bottom Action Bar */}
        <GlassCard
          elevated
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs text-[#71809D]">Live baseline estimate</div>
              <div className="font-mono-num text-xl font-bold text-[#F4F7FF]">
                ${liveAggregate.current.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
                <span className="text-xs font-normal text-[#71809D]">/mo</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#71809D]">Est. savings opportunity</div>
              <div className="font-mono-num text-xl font-bold text-[#27D9A0]">
                ~${liveAggregate.savings.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            <GradientButton variant="secondary" onClick={handleAddWorkload}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add workload
            </GradientButton>
            <GradientButton size="lg" loading={isCalculating} onClick={handleCalculate}>
              Run full optimization
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </GradientButton>
          </div>
        </GlassCard>
      </div>
    </AppSidebar>
  );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AIIntakePanel } from '../components/AIIntakePanel';
import { AppSidebar } from '../components/AppSidebar';
import { ExtractedDataPreview } from '../components/ExtractedDataPreview';
import { GradientButton } from '../components/GradientButton';
import { useTokenWise } from '../context/TokenWiseContext';
import { analyzeWorkloadWithAI } from '../services/api';
import type { ExtractedWorkloadDraft, WorkloadInput } from '../shared/types';

export const AIIntakePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    setWorkloads,
    setReportName,
    calculateAndSaveReport,
    isCalculating,
    pushToast,
  } = useTokenWise();

  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<ExtractedWorkloadDraft[]>([]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeWorkloadWithAI(description);
      setDrafts(result.workloads);
      pushToast({
        type: 'success',
        title: `Extracted ${result.workloads.length} workload${result.workloads.length > 1 ? 's' : ''}`,
        message: 'Review and confirm parameters before running cost calculations.',
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze workload description.';
      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toWorkloadInputs = (): WorkloadInput[] =>
    drafts.map((d, idx) => ({
      id: `ai-wl-${Date.now()}-${idx}`,
      name: d.name,
      provider: d.provider,
      modelId: d.modelId,
      monthlyRequests: d.monthlyRequests,
      avgInputTokens: d.avgInputTokens,
      avgOutputTokens: d.avgOutputTokens,
      taskType: d.taskType,
      qualityRequirement: d.qualityRequirement,
      repeatedPrefixPct: d.repeatedPrefixPct,
      batchEligiblePct: d.batchEligiblePct,
    }));

  const handleConfirmAndCalculate = async () => {
    const confirmedWorkloads = toWorkloadInputs();
    if (confirmedWorkloads.length === 0) return;

    const title =
      confirmedWorkloads.length === 1
        ? `${confirmedWorkloads[0].name} Audit`
        : 'AI-Extracted Multi-Workload Audit';
    setWorkloads(confirmedWorkloads);
    setReportName(title);

    const report = await calculateAndSaveReport(confirmedWorkloads, title);
    if (report) {
      navigate('/dashboard');
    }
  };

  const handleEditInCalculator = () => {
    const confirmedWorkloads = toWorkloadInputs();
    if (confirmedWorkloads.length > 0) {
      setWorkloads(confirmedWorkloads);
    }
    navigate('/calculator');
  };

  return (
    <AppSidebar
      pageTitle="AI Workload Intake"
      headerActions={
        <GradientButton variant="secondary" size="sm" onClick={() => navigate('/calculator')}>
          Manual calculator
        </GradientButton>
      }
    >
      <div className="space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF]">
            Extract workloads with AI assistance
          </h2>
          <p className="text-sm text-[#A7B4CC]">
            Describe your LLM usage in natural language. TokenWise parses models, request volume,
            and caching parameters into editable fields—nothing is calculated until you confirm.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5">
            <AIIntakePanel
              description={description}
              onDescriptionChange={setDescription}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              error={error}
              onManualFallback={() => navigate('/calculator')}
            />
          </div>

          <div className="xl:col-span-7">
            <ExtractedDataPreview
              drafts={drafts}
              isAnalyzing={isAnalyzing}
              isCalculating={isCalculating}
              onUpdateDraft={(index, updated) =>
                setDrafts((prev) => prev.map((d, i) => (i === index ? updated : d)))
              }
              onConfirmAndCalculate={handleConfirmAndCalculate}
              onEditInCalculator={handleEditInCalculator}
            />
          </div>
        </div>
      </div>
    </AppSidebar>
  );
};

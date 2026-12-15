import React from 'react';
import { CheckCircle2, Edit3, Sparkles } from 'lucide-react';
import { TASK_TYPE_META, getModelsByProvider } from '../shared/models';
import type { ExtractedWorkloadDraft, ProviderId, TaskType } from '../shared/types';
import { EmptyState } from './EmptyState';
import { GlassCard } from './GlassCard';
import { GradientButton } from './GradientButton';
import { LoadingSkeleton } from './LoadingSkeleton';
import { ModelSelector } from './ModelSelector';
import { NeonBadge } from './NeonBadge';
import { ProviderSelector } from './ProviderSelector';
import { QualitySelector } from './QualitySelector';
import { TokenInput } from './TokenInput';

interface ExtractedDataPreviewProps {
  drafts: ExtractedWorkloadDraft[];
  isAnalyzing: boolean;
  isCalculating: boolean;
  onUpdateDraft: (index: number, updated: ExtractedWorkloadDraft) => void;
  onConfirmAndCalculate: () => void;
  onEditInCalculator: () => void;
}

export const ExtractedDataPreview: React.FC<ExtractedDataPreviewProps> = ({
  drafts,
  isAnalyzing,
  isCalculating,
  onUpdateDraft,
  onConfirmAndCalculate,
  onEditInCalculator,
}) => {
  if (isAnalyzing) {
    return (
      <GlassCard className="h-full">
        <LoadingSkeleton variant="intake" />
      </GlassCard>
    );
  }

  if (drafts.length === 0) {
    return (
      <div className="h-full flex items-center">
        <EmptyState
          icon={<Sparkles className="w-5 h-5" />}
          title="Extracted fields appear here"
          description="Describe your AI workload on the left and click Analyze workload. Every extracted parameter will be editable here before any cost calculation runs."
        />
      </div>
    );
  }

  const handleProviderChange = (index: number, draft: ExtractedWorkloadDraft, provider: ProviderId) => {
    const models = getModelsByProvider(provider);
    onUpdateDraft(index, {
      ...draft,
      provider,
      modelId: models[0]?.id ?? draft.modelId,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F7FF]">
            Review extracted workloads
          </h2>
          <p className="text-xs text-[#A7B4CC] mt-0.5">
            Verify or edit any inferred values below before calculating optimization savings.
          </p>
        </div>
        <NeonBadge tone="cyan">
          <Edit3 className="w-3 h-3" aria-hidden="true" />
          Review required
        </NeonBadge>
      </div>

      {drafts.map((draft, idx) => {
        const inferredSet = new Set(draft.inferredFields);
        return (
          <GlassCard key={idx} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/8">
              <input
                type="text"
                aria-label={`Extracted workload ${idx + 1} name`}
                value={draft.name}
                onChange={(e) => onUpdateDraft(idx, { ...draft, name: e.target.value })}
                className="font-display text-base font-semibold text-[#F4F7FF] bg-transparent border-b border-white/10 focus:border-[#21C8E8] focus:outline-none pb-1 flex-1"
              />
              {draft.inferredFields.length > 0 && (
                <span className="text-xs text-[#21C8E8] shrink-0">
                  {draft.inferredFields.length} inferred field{draft.inferredFields.length > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {draft.confidenceNotes && (
              <p className="text-xs text-[#A7B4CC] bg-[#0D1428]/70 rounded-xl px-3.5 py-2.5 border border-white/8">
                {draft.confidenceNotes}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#A7B4CC]">Provider</label>
                  {inferredSet.has('provider') && (
                    <span className="text-[11px] text-[#21C8E8]">Inferred</span>
                  )}
                </div>
                <ProviderSelector
                  value={draft.provider}
                  onChange={(provider) => handleProviderChange(idx, draft, provider)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#A7B4CC]">Model</label>
                  {inferredSet.has('modelId') && (
                    <span className="text-[11px] text-[#21C8E8]">Inferred</span>
                  )}
                </div>
                <ModelSelector
                  provider={draft.provider}
                  value={draft.modelId}
                  onChange={(modelId) => onUpdateDraft(idx, { ...draft, modelId })}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#A7B4CC]">Task type</label>
                  {inferredSet.has('taskType') && (
                    <span className="text-[11px] text-[#21C8E8]">Inferred</span>
                  )}
                </div>
                <select
                  value={draft.taskType}
                  onChange={(e) =>
                    onUpdateDraft(idx, { ...draft, taskType: e.target.value as TaskType })
                  }
                  className="w-full h-11 rounded-[12px] bg-[#0D1428] border border-white/12 px-3.5 text-sm text-[#F4F7FF] focus:border-[#21C8E8]"
                >
                  {TASK_TYPE_META.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#0D1428] text-[#F4F7FF]">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <TokenInput
                id={`ext-req-${idx}`}
                label="Monthly requests"
                value={draft.monthlyRequests}
                min={1}
                inferred={inferredSet.has('monthlyRequests')}
                onChange={(monthlyRequests) => onUpdateDraft(idx, { ...draft, monthlyRequests })}
              />
              <TokenInput
                id={`ext-in-${idx}`}
                label="Avg input tokens"
                value={draft.avgInputTokens}
                min={1}
                suffix="tok"
                inferred={inferredSet.has('avgInputTokens')}
                onChange={(avgInputTokens) => onUpdateDraft(idx, { ...draft, avgInputTokens })}
              />
              <TokenInput
                id={`ext-out-${idx}`}
                label="Avg output tokens"
                value={draft.avgOutputTokens}
                min={1}
                suffix="tok"
                inferred={inferredSet.has('avgOutputTokens')}
                onChange={(avgOutputTokens) => onUpdateDraft(idx, { ...draft, avgOutputTokens })}
              />
              <TokenInput
                id={`ext-prefix-${idx}`}
                label="Repeated prefix"
                value={draft.repeatedPrefixPct}
                min={0}
                max={100}
                suffix="%"
                inferred={inferredSet.has('repeatedPrefixPct')}
                onChange={(repeatedPrefixPct) =>
                  onUpdateDraft(idx, { ...draft, repeatedPrefixPct })
                }
              />
              <TokenInput
                id={`ext-batch-${idx}`}
                label="Batch eligible"
                value={draft.batchEligiblePct}
                min={0}
                max={100}
                suffix="%"
                inferred={inferredSet.has('batchEligiblePct')}
                onChange={(batchEligiblePct) =>
                  onUpdateDraft(idx, { ...draft, batchEligiblePct })
                }
              />
            </div>

            <QualitySelector
              value={draft.qualityRequirement}
              inferred={inferredSet.has('qualityRequirement')}
              onChange={(qualityRequirement) =>
                onUpdateDraft(idx, { ...draft, qualityRequirement })
              }
            />
          </GlassCard>
        );
      })}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <GradientButton variant="secondary" onClick={onEditInCalculator}>
          Open in full calculator
        </GradientButton>
        <GradientButton size="lg" loading={isCalculating} onClick={onConfirmAndCalculate}>
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Confirm & calculate savings
        </GradientButton>
      </div>
    </div>
  );
};

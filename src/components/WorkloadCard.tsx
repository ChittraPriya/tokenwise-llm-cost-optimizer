import React from 'react';
import { Trash2 } from 'lucide-react';
import { estimateWorkloadQuick } from '../shared/calculator';
import { TASK_TYPE_META, getModelsByProvider } from '../shared/models';
import type { ProviderId, TaskType, WorkloadInput } from '../shared/types';
import { GlassCard } from './GlassCard';
import { ModelSelector } from './ModelSelector';
import { ProviderSelector } from './ProviderSelector';
import { QualitySelector } from './QualitySelector';
import { TokenInput } from './TokenInput';

interface WorkloadCardProps {
  workload: WorkloadInput;
  index: number;
  canRemove: boolean;
  errors?: Record<string, string>;
  onChange: (updated: WorkloadInput) => void;
  onRemove: () => void;
}

export const WorkloadCard: React.FC<WorkloadCardProps> = ({
  workload,
  index,
  canRemove,
  errors = {},
  onChange,
  onRemove,
}) => {
  const quickEstimate = estimateWorkloadQuick(workload);

  const handleProviderChange = (provider: ProviderId) => {
    const providerModels = getModelsByProvider(provider);
    onChange({
      ...workload,
      provider,
      modelId: providerModels[0]?.id ?? workload.modelId,
    });
  };

  return (
    <GlassCard className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/8">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 text-xs text-[#71809D] mb-1.5">
            <span className="font-mono-num">Workload {String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span>Live baseline estimate</span>
          </div>
          <input
            type="text"
            aria-label={`Workload ${index + 1} name`}
            value={workload.name}
            onChange={(e) => onChange({ ...workload, name: e.target.value })}
            placeholder="e.g. Customer Support RAG Assistant"
            className={`w-full bg-transparent font-display text-lg font-semibold text-[#F4F7FF] placeholder:text-[#71809D] border-b pb-1 focus:outline-none transition-colors ${
              errors.name
                ? 'border-[#FF657A]'
                : 'border-white/10 focus:border-[#21C8E8]'
            }`}
          />
          {errors.name && <p className="mt-1 text-xs text-[#FF657A]">{errors.name}</p>}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
          <div className="text-left sm:text-right">
            <div className="text-[11px] text-[#71809D]">Est. monthly baseline</div>
            <div className="font-mono-num text-lg font-semibold text-[#F4F7FF]">
              ${quickEstimate.currentMonthlyCost.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              <span className="text-xs font-normal text-[#71809D]">/mo</span>
            </div>
            {quickEstimate.estimatedSavings > 0 && (
              <div className="font-mono-num text-xs text-[#27D9A0]">
                Est. save ${quickEstimate.estimatedSavings.toLocaleString('en-US', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}/mo
              </div>
            )}
          </div>

          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${workload.name || 'workload'}`}
              className="h-10 w-10 inline-flex items-center justify-center rounded-[10px] border border-white/10 bg-[#0D1428] text-[#71809D] hover:text-[#FF657A] hover:border-[#FF657A]/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Provider, Model, Task Type */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor={`provider-${workload.id}`}
            className="block text-xs font-medium text-[#A7B4CC] mb-1.5"
          >
            Current provider
          </label>
          <ProviderSelector
            id={`provider-${workload.id}`}
            value={workload.provider}
            onChange={handleProviderChange}
          />
        </div>

        <div>
          <label
            htmlFor={`model-${workload.id}`}
            className="block text-xs font-medium text-[#A7B4CC] mb-1.5"
          >
            Current model
          </label>
          <ModelSelector
            id={`model-${workload.id}`}
            provider={workload.provider}
            value={workload.modelId}
            onChange={(modelId) => onChange({ ...workload, modelId })}
          />
        </div>

        <div>
          <label
            htmlFor={`task-${workload.id}`}
            className="block text-xs font-medium text-[#A7B4CC] mb-1.5"
          >
            Task type
          </label>
          <select
            id={`task-${workload.id}`}
            value={workload.taskType}
            onChange={(e) => onChange({ ...workload, taskType: e.target.value as TaskType })}
            className="w-full h-11 rounded-[12px] bg-[#0D1428] border border-white/12 px-3.5 text-sm text-[#F4F7FF] focus:border-[#21C8E8] transition-colors cursor-pointer"
          >
            {TASK_TYPE_META.map((t) => (
              <option key={t.id} value={t.id} className="bg-[#0D1428] text-[#F4F7FF]">
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Volume & Token Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <TokenInput
          id={`req-${workload.id}`}
          label="Monthly requests"
          value={workload.monthlyRequests}
          min={1}
          step={1000}
          tooltip="Total API calls per 30-day billing cycle"
          error={errors.monthlyRequests}
          onChange={(monthlyRequests) => onChange({ ...workload, monthlyRequests })}
        />

        <TokenInput
          id={`in-${workload.id}`}
          label="Avg input tokens"
          value={workload.avgInputTokens}
          min={1}
          step={50}
          suffix="tok"
          tooltip="Average prompt + context tokens per request"
          error={errors.avgInputTokens}
          onChange={(avgInputTokens) => onChange({ ...workload, avgInputTokens })}
        />

        <TokenInput
          id={`out-${workload.id}`}
          label="Avg output tokens"
          value={workload.avgOutputTokens}
          min={1}
          step={25}
          suffix="tok"
          tooltip="Average completion tokens generated per request"
          error={errors.avgOutputTokens}
          onChange={(avgOutputTokens) => onChange({ ...workload, avgOutputTokens })}
        />

        <TokenInput
          id={`prefix-${workload.id}`}
          label="Repeated prefix"
          value={workload.repeatedPrefixPct}
          min={0}
          max={100}
          step={5}
          suffix="%"
          tooltip="Share of input tokens that stay static (system prompts, tool schemas, shared docs) eligible for prompt caching"
          error={errors.repeatedPrefixPct}
          onChange={(repeatedPrefixPct) => onChange({ ...workload, repeatedPrefixPct })}
        />

        <TokenInput
          id={`batch-${workload.id}`}
          label="Batch-eligible traffic"
          value={workload.batchEligiblePct}
          min={0}
          max={100}
          step={5}
          suffix="%"
          tooltip="Share of requests that can tolerate asynchronous 24h batch execution for a 50% rate reduction"
          error={errors.batchEligiblePct}
          onChange={(batchEligiblePct) => onChange({ ...workload, batchEligiblePct })}
        />
      </div>

      {/* Quality Requirement */}
      <QualitySelector
        value={workload.qualityRequirement}
        onChange={(qualityRequirement) => onChange({ ...workload, qualityRequirement })}
      />
    </GlassCard>
  );
};

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { PROVIDERS } from '../shared/models';
import type { ModelComparisonRow, QualityTier } from '../shared/types';
import { GlassCard } from './GlassCard';
import { NeonBadge } from './NeonBadge';

interface ModelComparisonTableProps {
  rows: ModelComparisonRow[];
}

const TIER_TONE: Record<QualityTier, 'violet' | 'cyan' | 'success' | 'neutral'> = {
  frontier: 'violet',
  high: 'cyan',
  efficient: 'success',
  economy: 'neutral',
};

export const ModelComparisonTable: React.FC<ModelComparisonTableProps> = ({ rows }) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    rows.find((r) => r.isRecommended)?.model.id ?? null
  );

  const getProviderBrand = (providerId: string) => {
    return PROVIDERS.find((p) => p.id === providerId);
  };

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet Responsive Table */}
      <GlassCard padding="none" className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#0D1428]/70 text-xs font-medium text-[#71809D]">
                <th className="py-3.5 pl-6 pr-4">Provider</th>
                <th className="py-3.5 pr-4">Model name</th>
                <th className="py-3.5 pr-4 text-right">Input / 1M</th>
                <th className="py-3.5 pr-4 text-right">Output / 1M</th>
                <th className="py-3.5 pr-4">Quality tier</th>
                <th className="py-3.5 pr-4 text-right">Est. monthly cost</th>
                <th className="py-3.5 pr-4 text-right">Potential savings</th>
                <th className="py-3.5 pr-6 text-right">Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm">
              {rows.map((row) => {
                const brand = getProviderBrand(row.model.provider);
                const isExpanded = expandedId === row.model.id;
                return (
                  <React.Fragment key={row.model.id}>
                    <tr
                      onClick={() =>
                        setExpandedId((prev) => (prev === row.model.id ? null : row.model.id))
                      }
                      className={`cursor-pointer transition-colors ${
                        row.isRecommended
                          ? 'bg-gradient-to-r from-[#8057FF]/12 via-[#21C8E8]/8 to-transparent hover:from-[#8057FF]/18'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-4 pl-6 pr-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="inline-flex h-7 w-9 items-center justify-center rounded-md text-[11px] font-mono-num font-semibold border border-white/10 bg-[#080D1B]"
                            style={{ color: brand?.accentColor ?? '#F4F7FF' }}
                          >
                            {brand?.shortCode ?? 'LLM'}
                          </span>
                          <span className="text-xs font-medium text-[#A7B4CC]">
                            {row.model.providerName}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-2 font-medium text-[#F4F7FF]">
                          <span>{row.model.name}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-[#71809D]" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-[#71809D]" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#71809D]">
                          {row.model.contextWindow} context · {row.model.latencyTier}
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-right font-mono-num text-[#A7B4CC]">
                        ${row.model.inputPricePer1M.toFixed(3).replace(/\.?0+$/, '')}
                      </td>
                      <td className="py-4 pr-4 text-right font-mono-num text-[#A7B4CC]">
                        ${row.model.outputPricePer1M.toFixed(2)}
                      </td>
                      <td className="py-4 pr-4">
                        <NeonBadge tone={TIER_TONE[row.model.qualityTier]} className="capitalize">
                          {row.model.qualityTier}
                        </NeonBadge>
                      </td>
                      <td className="py-4 pr-4 text-right font-mono-num font-semibold text-[#F4F7FF]">
                        ${row.estimatedMonthlyCost.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-4 pr-4 text-right font-mono-num">
                        {row.potentialSavings > 0 ? (
                          <span className="text-[#27D9A0] font-semibold">
                            +${row.potentialSavings.toLocaleString('en-US', {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            })}{' '}
                            <span className="text-[11px] font-normal">({row.savingsPct}%)</span>
                          </span>
                        ) : (
                          <span className="text-[#71809D]">
                            {row.potentialSavings < 0
                              ? `-$${Math.abs(row.potentialSavings).toLocaleString('en-US', {
                                  maximumFractionDigits: 0,
                                })}`
                              : '$0'}
                          </span>
                        )}
                      </td>
                      <td className="py-4 pr-6 text-right">
                        {row.isRecommended ? (
                          <NeonBadge tone="success">
                            <Sparkles className="w-3 h-3" aria-hidden="true" />
                            Recommended
                          </NeonBadge>
                        ) : row.isCurrent ? (
                          <NeonBadge tone="violet">Current baseline</NeonBadge>
                        ) : row.recommendationStatus === 'alternative' ? (
                          <NeonBadge tone="neutral">Viable option</NeonBadge>
                        ) : (
                          <NeonBadge tone="warning">Below quality tier</NeonBadge>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#080D1B]/60">
                        <td colSpan={8} className="px-6 py-4">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1.5 max-w-3xl">
                              <div className="text-xs font-semibold text-[#F4F7FF]">
                                Trade-off analysis
                              </div>
                              <p className="text-xs text-[#A7B4CC] leading-relaxed">
                                {row.tradeOffSummary}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-[#A7B4CC] shrink-0">
                              <span>
                                Prompt cache:{' '}
                                <strong className="text-[#F4F7FF]">
                                  {row.model.supportsCaching
                                    ? `${Math.round(row.model.cachedInputDiscount * 100)}% off`
                                    : 'N/A'}
                                </strong>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                Batch API:{' '}
                                <strong className="text-[#F4F7FF]">
                                  {row.model.supportsBatch
                                    ? `${Math.round(row.model.batchDiscount * 100)}% off`
                                    : 'N/A'}
                                </strong>
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Mobile Card Fallback */}
      <div className="md:hidden space-y-3">
        {rows.map((row) => {
          const isExpanded = expandedId === row.model.id;
          return (
            <GlassCard
              key={row.model.id}
              className={row.isRecommended ? 'border-[#27D9A0]/40 bg-[#27D9A0]/[0.04]' : ''}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-[#71809D]">{row.model.providerName}</div>
                  <div className="font-display text-base font-semibold text-[#F4F7FF]">
                    {row.model.name}
                  </div>
                </div>
                {row.isRecommended ? (
                  <NeonBadge tone="success">Recommended</NeonBadge>
                ) : row.isCurrent ? (
                  <NeonBadge tone="violet">Current</NeonBadge>
                ) : (
                  <NeonBadge tone={TIER_TONE[row.model.qualityTier]} className="capitalize">
                    {row.model.qualityTier}
                  </NeonBadge>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[#71809D]">Est. monthly cost</div>
                  <div className="font-mono-num text-base font-semibold text-[#F4F7FF]">
                    ${row.estimatedMonthlyCost.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#71809D]">Potential savings</div>
                  <div
                    className={`font-mono-num text-base font-semibold ${
                      row.potentialSavings > 0 ? 'text-[#27D9A0]' : 'text-[#A7B4CC]'
                    }`}
                  >
                    {row.potentialSavings > 0
                      ? `+$${row.potentialSavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                      : '$0'}
                  </div>
                </div>
                <div>
                  <div className="text-[#71809D]">Input / 1M</div>
                  <div className="font-mono-num text-[#A7B4CC]">${row.model.inputPricePer1M}</div>
                </div>
                <div className="text-right">
                  <div className="text-[#71809D]">Output / 1M</div>
                  <div className="font-mono-num text-[#A7B4CC]">${row.model.outputPricePer1M}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setExpandedId((prev) => (prev === row.model.id ? null : row.model.id))
                }
                className="mt-3 w-full pt-3 border-t border-white/8 flex items-center justify-between text-xs font-medium text-[#21C8E8] cursor-pointer"
              >
                <span>{isExpanded ? 'Hide trade-off notes' : 'View trade-off notes'}</span>
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {isExpanded && (
                <p className="mt-2.5 text-xs text-[#A7B4CC] leading-relaxed">
                  {row.tradeOffSummary}
                </p>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};

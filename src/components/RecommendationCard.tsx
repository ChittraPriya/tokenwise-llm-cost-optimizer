import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { WorkloadOptimizationResult } from '../shared/types';
import { GlassCard } from './GlassCard';
import { NeonBadge } from './NeonBadge';

interface RecommendationCardProps {
  workload: WorkloadOptimizationResult;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ workload }) => {
  const isSameModel = workload.currentModel.id === workload.recommendedModel.id;

  return (
    <GlassCard interactive className="flex flex-col justify-between space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-semibold text-[#F4F7FF]">
            {workload.workloadName}
          </h4>
          <p className="text-xs text-[#71809D] mt-0.5 capitalize">
            {workload.taskType} · {workload.qualityRequirement}
          </p>
        </div>
        <NeonBadge tone={workload.alreadyOptimal ? 'neutral' : 'success'}>
          {workload.alreadyOptimal ? 'Already optimal' : `Save ${workload.savingsPct.toFixed(1)}%`}
        </NeonBadge>
      </div>

      {/* Animated AI Routing Connection Visual */}
      <div className="rounded-xl bg-[#080D1B]/70 border border-white/8 p-3.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] text-[#71809D]">Current</div>
          <div className="text-xs sm:text-sm font-medium text-[#A7B4CC] truncate">
            {workload.currentModel.name}
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2 shrink-0" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8057FF]" />
          <span className="w-8 h-[2px] bg-gradient-to-r from-[#8057FF] to-[#21C8E8]" />
          <ArrowRight className="w-3.5 h-3.5 text-[#21C8E8]" />
        </div>

        <div className="min-w-0 text-right">
          <div className="text-[11px] text-[#21C8E8]">Recommended</div>
          <div className="text-xs sm:text-sm font-semibold text-[#F4F7FF] truncate">
            {workload.recommendedModel.name}
          </div>
        </div>
      </div>

      <p className="text-xs text-[#A7B4CC] leading-relaxed">{workload.explanation}</p>

      <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#71809D]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#27D9A0]" aria-hidden="true" />
          {isSameModel ? 'Cache & batch tuning' : 'Model + lever optimization'}
        </span>
        <span className="font-mono-num font-semibold text-[#27D9A0]">
          -${workload.monthlySavings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo
        </span>
      </div>
    </GlassCard>
  );
};

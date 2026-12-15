import React from 'react';
import { ArrowDownRight, Calendar, DollarSign, Info, Layers, ShieldCheck, TrendingDown } from 'lucide-react';
import type { OptimizationReport } from '../shared/types';
import { AnimatedCounter } from './AnimatedCounter';
import { GlassCard } from './GlassCard';
import { NeonBadge } from './NeonBadge';
import { StatCard } from './StatCard';

interface SavingsSummaryProps {
  report: OptimizationReport;
}

export const SavingsSummary: React.FC<SavingsSummaryProps> = ({ report }) => {
  const { summary } = report;

  return (
    <div className="space-y-6">
      {/* Prominent Violet-to-Cyan Savings Focal Banner */}
      <GlassCard
        elevated
        className="relative overflow-hidden border-[#8057FF]/35 bg-gradient-to-br from-[#172442]/95 via-[#111B35]/90 to-[#0D1428]"
      >
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl opacity-35"
          style={{
            background: 'radial-gradient(circle, #21C8E8 0%, #8057FF 55%, transparent 75%)',
          }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <NeonBadge tone={summary.monthlySavings > 0 ? 'success' : 'neutral'}>
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                {summary.savingsPct.toFixed(1)}% projected reduction
              </NeonBadge>
              <span className="text-xs text-[#A7B4CC]">
                Across {report.workloads.length} workload{report.workloads.length > 1 ? 's' : ''} ·{' '}
                {(summary.totalMonthlyRequests / 1000).toLocaleString('en-US', {
                  maximumFractionDigits: 1,
                })}
                k requests/mo
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF] tracking-tight">
              Projected annual savings of{' '}
              <span className="tw-gradient-text font-mono-num">
                <AnimatedCounter value={summary.annualSavings} prefix="$" decimals={0} />
              </span>
            </h2>
            <p className="text-sm text-[#A7B4CC] leading-relaxed">
              Calculated from deterministic model routing, prompt prefix caching, and batch API
              eligibility while respecting your quality guardrails.
            </p>
          </div>

          {/* Visual Spend Compression Meter */}
          <div className="lg:w-80 shrink-0 space-y-2.5 bg-[#080D1B]/60 rounded-2xl p-4 border border-white/8">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A7B4CC]">Current monthly</span>
              <span className="font-mono-num font-semibold text-[#F4F7FF]">
                ${summary.currentMonthlySpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/8 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8057FF] to-[#21C8E8] transition-all duration-700"
                style={{
                  width: `${
                    summary.currentMonthlySpend > 0
                      ? Math.max(4, (summary.optimizedMonthlySpend / summary.currentMonthlySpend) * 100)
                      : 100
                  }%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#27D9A0]">Optimized monthly</span>
              <span className="font-mono-num font-semibold text-[#27D9A0]">
                ${summary.optimizedMonthlySpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 4 Main KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Current monthly spend"
          value={summary.currentMonthlySpend}
          decimals={2}
          subtext="Unoptimized baseline across current models"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <StatCard
          label="Optimized monthly spend"
          value={summary.optimizedMonthlySpend}
          decimals={2}
          highlight="cyan"
          subtext="Post-routing, prompt cache, and batch execution"
          icon={<Layers className="w-4 h-4" />}
        />
        <StatCard
          label="Monthly savings"
          value={summary.monthlySavings}
          decimals={2}
          highlight="savings"
          subtext={`${summary.savingsPct.toFixed(1)}% monthly cost reduction`}
          icon={<ArrowDownRight className="w-4 h-4 text-[#27D9A0]" />}
        />
        <StatCard
          label="Annual savings"
          value={summary.annualSavings}
          decimals={0}
          highlight="savings"
          subtext="12-month projected run-rate impact"
          icon={<Calendar className="w-4 h-4 text-[#27D9A0]" />}
        />
      </div>

      {/* Conditional Business Notices */}
      {summary.meterlineEligible && (
        <GlassCard className="border-[#21C8E8]/40 bg-gradient-to-r from-[#8057FF]/12 via-[#111B35]/90 to-[#21C8E8]/12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-[#21C8E8]/15 border border-[#21C8E8]/35 flex items-center justify-center text-[#21C8E8] shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-semibold text-[#F4F7FF]">
                    Meterline Committed-Capacity Eligible
                  </h3>
                  <NeonBadge tone="cyan">Savings &gt; $1,000/mo</NeonBadge>
                </div>
                <p className="mt-1 text-sm text-[#A7B4CC] leading-relaxed">
                  With ${summary.monthlySavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo in
                  detected optimization headroom, your volume qualifies for Meterline reserved
                  throughput contracts—unlocking an additional 10%–18% committed-capacity discount
                  with guaranteed P99 latency SLAs.
                </p>
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {summary.lowSavingsNotice && (
        <GlassCard className="border-[#F5B942]/35 bg-[#F5B942]/5">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-[#F5B942]/15 border border-[#F5B942]/30 flex items-center justify-center text-[#F5B942] shrink-0">
              <Info className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#F4F7FF]">
                Your stack is already highly cost-efficient
              </h3>
              <p className="mt-1 text-sm text-[#A7B4CC] leading-relaxed">
                Projected savings are ${summary.monthlySavings.toFixed(2)}/mo (under $50/mo). You are
                already running lean models for your selected quality tier—switching providers now
                would likely add engineering overhead without meaningful ROI. Revisit TokenWise when
                your request volume scales above 500K/month.
              </p>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

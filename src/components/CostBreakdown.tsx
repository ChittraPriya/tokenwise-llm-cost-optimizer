import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { OptimizationReport } from '../shared/types';
import { GlassCard } from './GlassCard';

interface CostBreakdownProps {
  report: OptimizationReport;
}

const SLICE_COLORS = ['#8057FF', '#21C8E8', '#27D9A0', '#F5B942', '#FF657A', '#A7B4CC'];

export const CostBreakdown: React.FC<CostBreakdownProps> = ({ report }) => {
  const pieData = report.workloads.map((w, i) => ({
    name: w.workloadName,
    value: w.optimizedMonthlyCost > 0 ? w.optimizedMonthlyCost : w.currentMonthlyCost,
    color: SLICE_COLORS[i % SLICE_COLORS.length],
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Spend Share Donut */}
      <GlassCard className="flex flex-col justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-[#F4F7FF]">
            Cost breakdown by workload
          </h3>
          <p className="text-xs text-[#71809D] mt-0.5">
            Optimized monthly spend distribution
          </p>
        </div>

        <div className="h-52 w-full my-3">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
                stroke="none"
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D1428',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '12px',
                  color: '#F4F7FF',
                  fontSize: '12px',
                }}
                formatter={(value) => [
                  `$${Number(value ?? 0).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}/mo`,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2 pt-3 border-t border-white/8">
          {pieData.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 text-[#A7B4CC] truncate">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="font-mono-num text-[#F4F7FF] shrink-0">
                ${item.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Workload-Level Cost Breakdown Table */}
      <GlassCard className="lg:col-span-2 overflow-hidden">
        <div className="mb-4">
          <h3 className="font-display text-base font-semibold text-[#F4F7FF]">
            Workload-level cost ledger
          </h3>
          <p className="text-xs text-[#71809D] mt-0.5">
            Exact monthly baseline, optimized cost, and lever savings per workload
          </p>
        </div>

        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-medium text-[#71809D]">
                <th className="pb-3 pr-4">Workload</th>
                <th className="pb-3 pr-4">Routing</th>
                <th className="pb-3 pr-4 text-right">Current/mo</th>
                <th className="pb-3 pr-4 text-right">Optimized/mo</th>
                <th className="pb-3 text-right">Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 text-sm">
              {report.workloads.map((w) => (
                <tr key={w.workloadId} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 pr-4">
                    <div className="font-medium text-[#F4F7FF]">{w.workloadName}</div>
                    <div className="text-xs text-[#71809D] font-mono-num mt-0.5">
                      {(w.monthlyRequests / 1000).toLocaleString()}k req · {w.avgInputTokens} in /{' '}
                      {w.avgOutputTokens} out
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="text-xs text-[#A7B4CC]">
                      {w.currentModel.name} →{' '}
                      <span className="text-[#21C8E8] font-medium">{w.recommendedModel.name}</span>
                    </div>
                    <div className="text-[11px] text-[#71809D] mt-0.5">
                      Cache {w.repeatedPrefixPct}% · Batch {w.batchEligiblePct}%
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-right font-mono-num text-[#A7B4CC]">
                    ${w.currentMonthlyCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-mono-num text-[#F4F7FF] font-medium">
                    ${w.optimizedMonthlyCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="font-mono-num font-semibold text-[#27D9A0]">
                      -${w.monthlySavings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="font-mono-num text-[11px] text-[#71809D]">
                      {w.savingsPct.toFixed(1)}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { OptimizationReport } from '../shared/types';
import { GlassCard } from './GlassCard';

interface SavingsChartProps {
  report: OptimizationReport;
}

export const SavingsChart: React.FC<SavingsChartProps> = ({ report }) => {
  const spendComparisonData = report.workloads.map((w) => ({
    name: w.workloadName.length > 22 ? `${w.workloadName.slice(0, 20)}…` : w.workloadName,
    Current: w.currentMonthlyCost,
    Optimized: w.optimizedMonthlyCost,
  }));

  const leverData = [
    {
      name: 'Model Right-Sizing',
      savings: report.leverTotals.modelSwitchSavings,
      color: '#8057FF',
    },
    {
      name: 'Prompt Caching',
      savings: report.leverTotals.cachingSavings,
      color: '#21C8E8',
    },
    {
      name: 'Batch API Routing',
      savings: report.leverTotals.batchSavings,
      color: '#27D9A0',
    },
  ];

  const totalLevers =
    leverData[0].savings + leverData[1].savings + leverData[2].savings;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Current vs Optimized Spend Chart */}
      <GlassCard className="lg:col-span-2 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F4F7FF]">
              Current vs. optimized monthly spend
            </h3>
            <p className="text-xs text-[#71809D] mt-0.5">
              Per-workload baseline spend compared against optimized architecture
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#A7B4CC]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#8057FF]" />
              Current
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#21C8E8]" />
              Optimized
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={spendComparisonData}
              margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
              barGap={8}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#71809D"
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              />
              <YAxis
                stroke="#71809D"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => `$${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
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
                  })}`,
                ]}
              />
              <Bar dataKey="Current" fill="#8057FF" radius={[6, 6, 0, 0]} maxBarSize={44} />
              <Bar dataKey="Optimized" fill="#21C8E8" radius={[6, 6, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Optimization Lever Contribution Chart */}
      <GlassCard className="flex flex-col justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-[#F4F7FF]">
            Savings by optimization lever
          </h3>
          <p className="text-xs text-[#71809D] mt-0.5">
            Contribution of each engineering strategy to monthly savings
          </p>
        </div>

        <div className="h-44 w-full my-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={leverData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#A7B4CC"
                fontSize={12}
                width={120}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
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
                  'Savings',
                ]}
              />
              <Bar dataKey="savings" radius={[0, 6, 6, 0]} barSize={20}>
                {leverData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-white/8">
          {leverData.map((item) => {
            const share = totalLevers > 0 ? Math.round((item.savings / totalLevers) * 100) : 0;
            return (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#A7B4CC]">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono-num text-[#F4F7FF]">
                  ${item.savings.toLocaleString('en-US', { maximumFractionDigits: 0 })} ({share}%)
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};

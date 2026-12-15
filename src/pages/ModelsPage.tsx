import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppSidebar } from '../components/AppSidebar';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { ModelComparisonTable } from '../components/ModelComparisonTable';
import { useTokenWise } from '../context/TokenWiseContext';
import { calculateOptimizationReport } from '../shared/calculator';
import { PROVIDERS } from '../shared/models';
import type { ProviderId, QualityTier } from '../shared/types';
import { useNavigate } from 'react-router-dom';

export const ModelsPage: React.FC = () => {
  const navigate = useNavigate();
  const { report, workloads } = useTokenWise();

  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState<ProviderId | 'all'>('all');
  const [tierFilter, setTierFilter] = useState<QualityTier | 'all'>('all');

  // If user hasn't run a report yet, compute live comparison against their configured workloads
  const activeComparison = useMemo(() => {
    if (report) {
      return {
        rows: report.modelComparison,
        fromSavedReport: true,
      };
    }
    const computed = calculateOptimizationReport(workloads, 'Current Workload Estimate', 'live-cmp', 'local-engine');
    return {
      rows: computed.modelComparison,
      fromSavedReport: false,
    };
  }, [report, workloads]);

  const filteredRows = useMemo(() => {
    return activeComparison.rows.filter((row) => {
      if (providerFilter !== 'all' && row.model.provider !== providerFilter) return false;
      if (tierFilter !== 'all' && row.model.qualityTier !== tierFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          row.model.name.toLowerCase().includes(q) ||
          row.model.providerName.toLowerCase().includes(q) ||
          row.tradeOffSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeComparison.rows, providerFilter, tierFilter, search]);

  return (
    <AppSidebar
      pageTitle="Model Comparison"
      headerActions={
        <GradientButton size="sm" onClick={() => navigate('/calculator')}>
          Adjust workloads
        </GradientButton>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF]">
              Cross-provider model comparison
            </h2>
            <p className="text-sm text-[#A7B4CC]">
              {activeComparison.fromSavedReport
                ? 'Costs and potential savings reflect your latest calculated optimization report. Click any row to inspect trade-offs.'
                : 'Costs reflect your active calculator workloads. Click any row to expand prompt-caching, batch, and quality trade-offs.'}
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <GlassCard padding="sm" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="w-4 h-4 text-[#71809D] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search models or providers..."
              aria-label="Search models"
              className="w-full h-10 rounded-[10px] bg-[#0D1428] border border-white/10 pl-10 pr-3 text-sm text-[#F4F7FF] placeholder:text-[#71809D] focus:border-[#21C8E8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by provider"
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value as ProviderId | 'all')}
              className="h-10 rounded-[10px] bg-[#0D1428] border border-white/10 px-3 text-xs text-[#F4F7FF] cursor-pointer"
            >
              <option value="all">All providers</option>
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 rounded-[10px] bg-[#0D1428] border border-white/10">
              {(['all', 'frontier', 'high', 'efficient', 'economy'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-2.5 py-1 rounded-[7px] text-xs font-medium capitalize transition-colors cursor-pointer ${
                    tierFilter === tier
                      ? 'bg-[#8057FF] text-[#F4F7FF]'
                      : 'text-[#A7B4CC] hover:text-[#F4F7FF]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        <ModelComparisonTable rows={filteredRows} />
      </div>
    </AppSidebar>
  );
};

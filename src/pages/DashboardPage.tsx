import React, { useState } from 'react';
import { BarChart3, Calculator, RefreshCw, Share2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppSidebar } from '../components/AppSidebar';
import { CostBreakdown } from '../components/CostBreakdown';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { GradientButton } from '../components/GradientButton';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { RecommendationCard } from '../components/RecommendationCard';
import { SavingsChart } from '../components/SavingsChart';
import { SavingsSummary } from '../components/SavingsSummary';
import { ShareReportDialog } from '../components/ShareReportDialog';
import { useTokenWise } from '../context/TokenWiseContext';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    workloads,
    reportName,
    report,
    isCalculating,
    calculationError,
    calculateAndSaveReport,
  } = useTokenWise();

  const [shareOpen, setShareOpen] = useState(false);

  const handleRecalculate = async () => {
    await calculateAndSaveReport(workloads, reportName);
  };

  return (
    <AppSidebar
      pageTitle={report?.reportName || 'Optimization Results'}
      headerActions={
        <>
          <GradientButton
            variant="secondary"
            size="sm"
            loading={isCalculating}
            onClick={handleRecalculate}
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Recalculate</span>
          </GradientButton>
          {report && (
            <GradientButton size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share report</span>
            </GradientButton>
          )}
        </>
      }
    >
      {isCalculating ? (
        <LoadingSkeleton variant="dashboard" />
      ) : calculationError ? (
        <ErrorState
          title="Could not load optimization results"
          message={calculationError}
          onRetry={handleRecalculate}
          fallbackLabel="Edit workloads"
          onFallback={() => navigate('/calculator')}
        />
      ) : !report ? (
        <div className="py-10">
          <EmptyState
            icon={<BarChart3 className="w-6 h-6" />}
            title="No optimization calculation run yet"
            description="Run your configured workloads through the TokenWise engine to inspect projected savings, lever contributions, and model routing recommendations."
            actionLabel="Calculate Current Workloads"
            onAction={handleRecalculate}
            secondaryLabel="Edit in Calculator"
            onSecondaryAction={() => navigate('/calculator')}
          />
        </div>
      ) : (
        <div className="space-y-8">
          <SavingsSummary report={report} />

          <SavingsChart report={report} />

          <CostBreakdown report={report} />

          {/* Model Recommendation Cards */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F4F7FF]">
                  Model routing recommendations
                </h3>
                <p className="text-xs text-[#71809D]">
                  Tailored recommendations per workload based on task complexity and quality bar
                </p>
              </div>
              <div className="flex items-center gap-2">
                <GradientButton
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/models')}
                >
                  Compare all 17 models
                </GradientButton>
                <GradientButton
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/calculator')}
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit inputs
                </GradientButton>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {report.workloads.map((w) => (
                <RecommendationCard key={w.workloadId} workload={w} />
              ))}
            </div>
          </section>

          {/* Quick Next Step Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/8 text-xs text-[#71809D]">
            <span>
              Calculated via TokenWise backend engine ·{' '}
              {new Date(report.createdAt).toLocaleString()}
            </span>
            <button
              type="button"
              onClick={() => navigate('/intake')}
              className="inline-flex items-center gap-1.5 text-[#21C8E8] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Add another workload via AI Intake
            </button>
          </div>
        </div>
      )}

      <ShareReportDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        workloads={workloads}
        reportName={report?.reportName || reportName}
      />
    </AppSidebar>
  );
};

import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Lock, Share2 } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppNavbar } from '../components/AppNavbar';
import { CostBreakdown } from '../components/CostBreakdown';
import { ErrorState } from '../components/ErrorState';
import { Footer } from '../components/Footer';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { RecommendationCard } from '../components/RecommendationCard';
import { SavingsChart } from '../components/SavingsChart';
import { SavingsSummary } from '../components/SavingsSummary';
import { useTokenWise } from '../context/TokenWiseContext';
import { fetchPublicReport } from '../services/api';
import type { OptimizationReport } from '../shared/types';

function redactSensitiveText(text: string): string {
  return text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[redacted]');
}

export const PublicReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { pushToast } = useTokenWise();

  const [report, setReport] = useState<OptimizationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadReport = async () => {
    if (!id) {
      setError('Missing report identifier.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const encoded = searchParams.get('d');
      const data = await fetchPublicReport(id, encoded);
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load public report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [id]);

  const handleShareCopy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    pushToast({ type: 'success', title: 'Public report URL copied' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen tw-mesh-bg text-[#F4F7FF] flex flex-col">
      <AppNavbar mode="public" />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {loading ? (
          <LoadingSkeleton variant="dashboard" />
        ) : error || !report ? (
          <div className="max-w-2xl mx-auto py-12">
            <ErrorState
              title="Shared report unavailable"
              message={error || 'This optimization report could not be located.'}
              onRetry={loadReport}
              fallbackLabel="Create a new optimization report"
              onFallback={() => navigate('/calculator')}
            />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Public Report Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#27D9A0]">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Public read-only optimization report · Personal &amp; company identifiers omitted</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF]">
                  {redactSensitiveText(report.reportName)}
                </h1>
                <p className="text-xs text-[#71809D]">
                  Report ID: <span className="font-mono-num">{report.id}</span> · Generated{' '}
                  {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <GradientButton variant="secondary" onClick={handleShareCopy}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Link copied' : 'Share link'}
                </GradientButton>
                <GradientButton onClick={() => navigate('/calculator')}>
                  Optimize your stack
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </GradientButton>
              </div>
            </div>

            <SavingsSummary report={report} />

            <SavingsChart report={report} />

            <CostBreakdown report={report} />

            {/* Optimization Explanations */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#F4F7FF]">
                Workload optimization explanations
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {report.workloads.map((w) => (
                  <RecommendationCard key={w.workloadId} workload={w} />
                ))}
              </div>
            </section>

            {/* Bottom Call to Action */}
            <GlassCard elevated className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-[#F4F7FF]">
                  Want to model your own LLM workloads?
                </h3>
                <p className="text-sm text-[#A7B4CC]">
                  Compare 17 models across OpenAI, Anthropic, Google, DeepSeek, Mistral, and Groq.
                </p>
              </div>
              <GradientButton onClick={() => navigate('/calculator')}>
                <Share2 className="w-4 h-4" aria-hidden="true" />
                Run free analysis
              </GradientButton>
            </GlassCard>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { AIOrb } from '../components/AIOrb';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { AppNavbar } from '../components/AppNavbar';
import { Footer } from '../components/Footer';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { SavingsChart } from '../components/SavingsChart';
import { LANDING_BENCHMARK_PREVIEW } from '../services/fixtures';
import { PROVIDERS } from '../shared/models';

const FAQS = [
  {
    q: 'How does TokenWise calculate potential LLM savings?',
    a: 'TokenWise models your exact monthly request counts, average input/output tokens, repeated prompt prefixes, and batch-eligible traffic against published per-million token pricing, prompt-caching discounts, and batch API rates across six major providers.',
  },
  {
    q: 'Will switching to a cheaper model degrade response quality?',
    a: 'You control the quality guardrail per workload—choose "Must stay frontier", "Good enough is fine", or "Cheapest that works". TokenWise never recommends an economy model for complex coding or multi-step agentic pipelines unless you explicitly allow it.',
  },
  {
    q: 'Does AI Workload Intake require my API keys or production logs?',
    a: 'No. Simply describe your architecture in plain English—or enter token averages manually in the calculator. You review and edit every extracted field before any calculation runs.',
  },
  {
    q: 'Are shared public reports safe to send to finance or external stakeholders?',
    a: 'Yes. Public reports never include email addresses, company names, or credentials—only anonymized workload metrics, model recommendations, and projected cost reductions.',
  },
];

const PARTICLES = [
  { x: '12%', y: '22%', r: 1.8 },
  { x: '24%', y: '68%', r: 1.4 },
  { x: '38%', y: '18%', r: 2.0 },
  { x: '62%', y: '16%', r: 1.5 },
  { x: '76%', y: '74%', r: 2.0 },
  { x: '88%', y: '28%', r: 1.6 },
  { x: '52%', y: '82%', r: 1.4 },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const sample = LANDING_BENCHMARK_PREVIEW;

  return (
    <div className="min-h-screen tw-mesh-bg text-[#F4F7FF] flex flex-col">
      <AppNavbar mode="landing" />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-white/8">
          {/* Fine Starlight / Particle Backdrop */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
            aria-hidden="true"
          >
            {PARTICLES.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={p.r}
                fill={idx % 2 === 0 ? '#21C8E8' : '#8057FF'}
              />
            ))}
          </svg>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-7 space-y-6"
              >
                <p className="text-xs font-medium tracking-wide text-[#21C8E8]">
                  LLM Cost Intelligence &amp; Workload Optimization
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-bold tracking-tight leading-[1.08] text-balance">
                  Your AI Spend.{' '}
                  <span className="tw-gradient-text">Optimized by Intelligence.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#A7B4CC] leading-relaxed max-w-2xl">
                  Discover cheaper AI models, optimize your LLM workloads, and reduce API spending
                  without compromising quality.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <GradientButton size="lg" onClick={() => navigate('/calculator')}>
                    Start Optimizing
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </GradientButton>

                  <GradientButton
                    variant="secondary"
                    size="lg"
                    onClick={() => {
                      const el = document.getElementById('how-it-works');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Explore How It Works
                  </GradientButton>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#71809D]">
                  <button
                    type="button"
                    onClick={() => navigate('/intake')}
                    className="inline-flex items-center gap-1.5 text-[#A7B4CC] hover:text-[#21C8E8] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#8057FF]" aria-hidden="true" />
                    Or describe your stack in plain English
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>No API keys or SDK instrumentation required</span>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55 }}
                className="lg:col-span-5 flex flex-col items-center justify-center relative"
              >
                <AIOrb size="lg" className={prefersReducedMotion ? '' : 'animate-tw-float'} />

                {/* Floating Precision Routing Readout */}
                <GlassCard
                  elevated
                  padding="sm"
                  className="mt-6 w-full max-w-sm flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[11px] text-[#71809D]">Model Routing · Cache · Batch</div>
                    <div className="text-sm font-semibold text-[#F4F7FF] mt-0.5">
                      Multi-lever spend analyzer
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-num text-sm font-bold text-[#27D9A0]">
                      Up to 74%
                    </div>
                    <div className="text-[11px] text-[#71809D]">cost reduction</div>
                  </div>
                </GlassCard>
              </motion.div>
            </div>

            {/* AI Provider Logo Strip */}
            <div className="mt-16 pt-8 border-t border-white/8 flex flex-wrap items-center justify-between gap-6">
              <span className="text-xs font-medium text-[#71809D]">
                Evaluates live token economics across
              </span>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                {PROVIDERS.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 text-sm font-display font-semibold text-[#A7B4CC]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.accentColor }}
                    />
                    <span>{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PROBLEM STATEMENT + SAMPLE BENCHMARK */}
        <section id="product" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-medium text-[#8057FF]">The Hidden LLM Margin Leak</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Most teams pay frontier prices for commodity inference.
              </h2>
              <p className="text-sm sm:text-base text-[#A7B4CC] leading-relaxed">
                Engineering teams ship fast by wiring every feature—from ticket tagging to nightly
                digests—to flagship models. As volume scales, uncached system prompts and
                synchronous billing silently inflate monthly API invoices by 3x to 8x.
              </p>

              <div className="pt-2 space-y-3 border-t border-white/8">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#A7B4CC]">Illustrative 3-workload SaaS baseline</span>
                  <span className="font-mono-num font-semibold text-[#F4F7FF]">
                    ${sample.summary.currentMonthlySpend.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}
                    /mo
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#A7B4CC]">Optimized via TokenWise levers</span>
                  <span className="font-mono-num font-semibold text-[#27D9A0]">
                    ${sample.summary.optimizedMonthlySpend.toLocaleString('en-US', {
                      maximumFractionDigits: 0,
                    })}
                    /mo (-{sample.summary.savingsPct.toFixed(0)}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#71809D] px-1">
                <span>Sample benchmark visualization (3-workload SaaS fixture)</span>
                <span className="font-mono-num text-[#27D9A0]">
                  Annual impact: $
                  <AnimatedCounter value={sample.summary.annualSavings} decimals={0} />
                </span>
              </div>
              <SavingsChart report={sample} />
            </div>
          </div>
        </section>

        {/* HOW IT WORKS IN 3 STEPS */}
        <section
          id="how-it-works"
          className="border-y border-white/8 bg-[#0D1428]/55 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-[#21C8E8]">How TokenWise works</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Three steps from guesswork to verified savings.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard className="space-y-4">
                <div className="font-mono-num text-xs font-semibold text-[#8057FF]">
                  01. Map your workloads
                </div>
                <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                  Configure manually or describe in plain text
                </h3>
                <p className="text-sm text-[#A7B4CC] leading-relaxed">
                  Use the multi-workload calculator or paste an architecture summary into AI
                  Workload Intake. Review every extracted token count and prefix ratio before
                  running calculations.
                </p>
              </GlassCard>

              <GlassCard className="space-y-4">
                <div className="font-mono-num text-xs font-semibold text-[#21C8E8]">
                  02. Simulate routing &amp; levers
                </div>
                <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                  Model swaps, prompt caching, and batch APIs
                </h3>
                <p className="text-sm text-[#A7B4CC] leading-relaxed">
                  Our deterministic engine evaluates eligible models across 6 providers against your
                  exact quality bar, then layers verified prompt-caching and 50% batch discounts.
                </p>
              </GlassCard>

              <GlassCard className="space-y-4">
                <div className="font-mono-num text-xs font-semibold text-[#27D9A0]">
                  03. Compare &amp; share findings
                </div>
                <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                  Inspect trade-offs and export a clean report
                </h3>
                <p className="text-sm text-[#A7B4CC] leading-relaxed">
                  Review per-workload savings, inspect full provider pricing trade-offs, and share a
                  sanitized public report link with engineering leadership or finance.
                </p>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* KEY FEATURES ASYMMETRIC GRID */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-[#8057FF]">Engineered for AI teams</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Financial precision without black-box assumptions.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard className="md:col-span-2 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-[#8057FF]/15 border border-[#8057FF]/35 flex items-center justify-center text-[#C4B0FF]">
                <Layers className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                Three-lever optimization breakdown
              </h3>
              <p className="text-sm text-[#A7B4CC] leading-relaxed max-w-xl">
                Never guess where savings come from. TokenWise isolates exact dollar impact across
                model right-sizing, repeated prefix prompt caching, and asynchronous batch
                execution—and tells you honestly when your stack is already lean.
              </p>
            </GlassCard>

            <GlassCard className="space-y-3">
              <div className="h-10 w-10 rounded-xl bg-[#21C8E8]/15 border border-[#21C8E8]/35 flex items-center justify-center text-[#21C8E8]">
                <Cpu className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                Task-aware quality guardrails
              </h3>
              <p className="text-sm text-[#A7B4CC] leading-relaxed">
                Separate requirements for chat, extraction, summarization, code generation, RAG, and
                agentic loops.
              </p>
            </GlassCard>

            <GlassCard className="space-y-3">
              <div className="h-10 w-10 rounded-xl bg-[#27D9A0]/15 border border-[#27D9A0]/35 flex items-center justify-center text-[#27D9A0]">
                <TrendingDown className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                Meterline capacity check
              </h3>
              <p className="text-sm text-[#A7B4CC] leading-relaxed">
                Automatically detects when monthly savings exceed $1,000/mo to unlock committed
                throughput pricing.
              </p>
            </GlassCard>

            <GlassCard className="md:col-span-2 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-[#8057FF]/15 border border-[#8057FF]/35 flex items-center justify-center text-[#21C8E8]">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F4F7FF]">
                Human-reviewed AI extraction &amp; privacy-safe sharing
              </h3>
              <p className="text-sm text-[#A7B4CC] leading-relaxed max-w-xl">
                AI Workload Intake highlights inferred fields for manual verification before any
                calculation runs, and public report links strip emails and organization identifiers.
              </p>
            </GlassCard>
          </div>
        </section>

        {/* SUPPORTED PROVIDERS GRID */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
          <GlassCard className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F7FF]">
                  Supported AI providers
                </h2>
                <p className="text-sm text-[#A7B4CC] mt-1">
                  Compare 17 flagship, high-efficiency, and economy models side by side.
                </p>
              </div>
              <GradientButton variant="secondary" onClick={() => navigate('/models')}>
                Explore model pricing
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </GradientButton>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {PROVIDERS.map((provider) => (
                <div
                  key={provider.id}
                  className="rounded-xl bg-[#080D1B]/75 border border-white/8 p-4 flex flex-col justify-between gap-3"
                >
                  <span
                    className="font-mono-num text-xs font-bold"
                    style={{ color: provider.accentColor }}
                  >
                    {provider.shortCode}
                  </span>
                  <span className="font-display text-sm font-semibold text-[#F4F7FF]">
                    {provider.name}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
          <div className="text-center space-y-2 mb-10">
            <p className="text-xs font-medium text-[#21C8E8]">FAQ</p>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Common engineering questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <GlassCard key={item.q} padding="none" className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.02]"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-[#F4F7FF]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#A7B4CC] shrink-0 transition-transform duration-200 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-6 pb-5 text-sm text-[#A7B4CC] leading-relaxed border-t border-white/6 pt-3">
                      {item.a}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
          <GlassCard
            elevated
            className="text-center py-14 px-6 border-[#8057FF]/35 bg-gradient-to-br from-[#172442]/95 via-[#111B35]/90 to-[#0D1428]"
          >
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-[#8057FF]/30 to-[#21C8E8]/25 border border-white/15 flex items-center justify-center text-[#21C8E8]">
                <Zap className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Ready to see what your LLM workloads actually cost?
              </h2>
              <p className="text-sm sm:text-base text-[#A7B4CC]">
                Build a multi-workload cost model in under two minutes or let TokenWise parse your
                architecture notes automatically.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <GradientButton size="lg" onClick={() => navigate('/calculator')}>
                  Launch Workload Calculator
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </GradientButton>
                <GradientButton variant="secondary" size="lg" onClick={() => navigate('/intake')}>
                  Try AI Workload Intake
                </GradientButton>
              </div>
            </div>
          </GlassCard>
        </section>
      </main>

      <Footer />
    </div>
  );
};

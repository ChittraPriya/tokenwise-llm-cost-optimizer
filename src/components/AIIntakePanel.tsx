import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { AI_INTAKE_EXAMPLE_PROMPTS } from '../services/fixtures';
import { AIOrb } from './AIOrb';
import { ErrorState } from './ErrorState';
import { GlassCard } from './GlassCard';
import { GradientButton } from './GradientButton';

interface AIIntakePanelProps {
  description: string;
  onDescriptionChange: (value: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  error: string | null;
  onManualFallback: () => void;
}

export const AIIntakePanel: React.FC<AIIntakePanelProps> = ({
  description,
  onDescriptionChange,
  onAnalyze,
  isAnalyzing,
  error,
  onManualFallback,
}) => {
  return (
    <GlassCard elevated className="flex flex-col justify-between space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <AIOrb size="sm" active={isAnalyzing} className="mx-auto sm:mx-0 shrink-0" />
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F7FF]">
            Describe your LLM architecture
          </h2>
          <p className="mt-1.5 text-sm text-[#A7B4CC] leading-relaxed">
            Paste notes from your billing dashboard, system architecture, or engineering specs.
            TokenWise extracts models, token counts, and caching potential for your review.
          </p>
        </div>
      </div>

      {/* Example Prompts */}
      <div>
        <div className="text-xs font-medium text-[#71809D] mb-2">Try an example prompt</div>
        <div className="flex flex-wrap gap-2">
          {AI_INTAKE_EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex.title}
              type="button"
              onClick={() => onDescriptionChange(ex.prompt)}
              className="px-3 py-1.5 rounded-[10px] bg-[#0D1428] border border-white/10 text-xs font-medium text-[#A7B4CC] hover:text-[#F4F7FF] hover:border-[#21C8E8]/50 transition-colors cursor-pointer"
            >
              {ex.title}
            </button>
          ))}
        </div>
      </div>

      {/* Natural Language Textarea */}
      <div>
        <label htmlFor="ai-workload-input" className="block text-xs font-medium text-[#A7B4CC] mb-2">
          Workload description
        </label>
        <textarea
          id="ai-workload-input"
          rows={7}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Example: We run a support chatbot on GPT-4o handling 400,000 requests/month with 2,200 input tokens (70% static system prompt + docs) and 300 output tokens..."
          className="w-full rounded-[14px] bg-[#0D1428] border border-white/12 p-4 text-sm text-[#F4F7FF] placeholder:text-[#71809D] leading-relaxed focus:border-[#21C8E8] transition-colors resize-y"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-[#71809D]">
          <span>Review extracted fields before any cost calculation runs.</span>
          <span className="font-mono-num">{description.length} / 4000</span>
        </div>
      </div>

      {error && (
        <ErrorState
          title="AI extraction could not complete"
          message={error}
          onRetry={onAnalyze}
          fallbackLabel="Switch to Manual Calculator"
          onFallback={onManualFallback}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onManualFallback}
          className="text-xs font-medium text-[#A7B4CC] hover:text-[#F4F7FF] underline underline-offset-4 cursor-pointer"
        >
          Prefer manual entry? Open calculator
        </button>

        <GradientButton
          size="lg"
          loading={isAnalyzing}
          disabled={description.trim().length < 15 || isAnalyzing}
          onClick={onAnalyze}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          {isAnalyzing ? 'Analyzing workload...' : 'Analyze workload'}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </GradientButton>
      </div>
    </GlassCard>
  );
};

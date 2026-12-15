import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { GradientButton } from './GradientButton';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  fallbackLabel?: string;
  onFallback?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  fallbackLabel,
  onFallback,
}) => {
  return (
    <GlassCard className="border-[#FF657A]/35 bg-[#FF657A]/5 p-6">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="h-10 w-10 rounded-xl bg-[#FF657A]/15 border border-[#FF657A]/30 flex items-center justify-center text-[#FF657A] shrink-0">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-base font-semibold text-[#F4F7FF]">{title}</h3>
          <p className="mt-1 text-sm text-[#A7B4CC] leading-relaxed">{message}</p>
          {(onRetry || (fallbackLabel && onFallback)) && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {onRetry && (
                <GradientButton size="sm" variant="secondary" onClick={onRetry}>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Try again
                </GradientButton>
              )}
              {fallbackLabel && onFallback && (
                <GradientButton size="sm" onClick={onFallback}>
                  {fallbackLabel}
                </GradientButton>
              )}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

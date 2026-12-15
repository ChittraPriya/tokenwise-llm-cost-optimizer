import React from 'react';
import { GlassCard } from './GlassCard';
import { GradientButton } from './GradientButton';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) => {
  return (
    <GlassCard className="text-center py-14 px-6 max-w-xl mx-auto">
      <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-[#172442] border border-white/10 flex items-center justify-center text-[#21C8E8]">
        {icon}
      </div>
      <h2 className="font-display text-xl font-semibold text-[#F4F7FF]">{title}</h2>
      <p className="mt-2 text-sm text-[#A7B4CC] leading-relaxed max-w-md mx-auto">{description}</p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <GradientButton onClick={onAction}>{actionLabel}</GradientButton>
          )}
          {secondaryLabel && onSecondaryAction && (
            <GradientButton variant="secondary" onClick={onSecondaryAction}>
              {secondaryLabel}
            </GradientButton>
          )}
        </div>
      )}
    </GlassCard>
  );
};

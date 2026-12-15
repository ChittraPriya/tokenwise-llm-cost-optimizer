import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  elevated = false,
  interactive = false,
  padding = 'md',
}) => {
  return (
    <div
      className={`rounded-[18px] ${
        elevated ? 'tw-glass-elevated' : 'tw-glass'
      } ${PADDING_MAP[padding]} ${
        interactive
          ? 'transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

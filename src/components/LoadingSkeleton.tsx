import React from 'react';
import { GlassCard } from './GlassCard';

export const LoadingSkeleton: React.FC<{ variant?: 'dashboard' | 'intake' | 'report' }> = ({
  variant = 'dashboard',
}) => {
  if (variant === 'intake') {
    return (
      <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Extracting workload parameters">
        <div className="h-6 w-48 rounded-lg bg-white/8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-white/6 border border-white/6" />
          ))}
        </div>
        <div className="h-20 rounded-xl bg-white/6 border border-white/6" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Calculating optimization results">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <GlassCard key={i} className="h-32">
            <div className="h-3.5 w-28 rounded bg-white/10" />
            <div className="mt-5 h-8 w-36 rounded bg-white/12" />
            <div className="mt-3 h-3 w-24 rounded bg-white/6" />
          </GlassCard>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 h-80">
          <div className="h-4 w-44 rounded bg-white/10" />
          <div className="mt-6 h-56 rounded-xl bg-white/5" />
        </GlassCard>
        <GlassCard className="h-80">
          <div className="h-4 w-36 rounded bg-white/10" />
          <div className="mt-6 h-56 rounded-xl bg-white/5" />
        </GlassCard>
      </div>
    </div>
  );
};

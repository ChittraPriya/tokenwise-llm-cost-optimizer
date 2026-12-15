import React from 'react';
import { AnimatedCounter } from './AnimatedCounter';
import { GlassCard } from './GlassCard';

interface StatCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  subtext?: string;
  highlight?: 'default' | 'savings' | 'cyan';
  icon?: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  prefix = '$',
  suffix = '',
  decimals = 0,
  subtext,
  highlight = 'default',
  icon,
}) => {
  const borderAccent =
    highlight === 'savings'
      ? 'border-[#27D9A0]/35 bg-gradient-to-br from-[#172442]/90 via-[#111B35]/85 to-[#27D9A0]/10'
      : highlight === 'cyan'
        ? 'border-[#21C8E8]/30 bg-gradient-to-br from-[#172442]/90 via-[#111B35]/85 to-[#21C8E8]/10'
        : '';

  const valueColor =
    highlight === 'savings'
      ? 'text-[#27D9A0]'
      : highlight === 'cyan'
        ? 'text-[#21C8E8]'
        : 'text-[#F4F7FF]';

  return (
    <GlassCard interactive className={`relative overflow-hidden ${borderAccent}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-[#A7B4CC] tracking-wide">{label}</p>
        {icon && <div className="text-[#71809D] shrink-0">{icon}</div>}
      </div>
      <div className={`mt-3 text-2xl sm:text-3xl font-bold tracking-tight ${valueColor}`}>
        <AnimatedCounter value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </div>
      {subtext && <p className="mt-2 text-xs text-[#71809D] leading-relaxed">{subtext}</p>}
    </GlassCard>
  );
};

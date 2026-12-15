import React from 'react';

interface NeonBadgeProps {
  tone?: 'violet' | 'cyan' | 'success' | 'warning' | 'danger' | 'neutral';
  children: React.ReactNode;
  className?: string;
}

const TONE_MAP = {
  violet: 'text-[#C4B0FF] bg-[#8057FF]/12 border-[#8057FF]/30',
  cyan: 'text-[#89EAFC] bg-[#21C8E8]/12 border-[#21C8E8]/30',
  success: 'text-[#27D9A0] bg-[#27D9A0]/12 border-[#27D9A0]/30',
  warning: 'text-[#F5B942] bg-[#F5B942]/12 border-[#F5B942]/30',
  danger: 'text-[#FF657A] bg-[#FF657A]/12 border-[#FF657A]/30',
  neutral: 'text-[#A7B4CC] bg-white/5 border-white/10',
};

export const NeonBadge: React.FC<NeonBadgeProps> = ({
  tone = 'neutral',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[8px] border text-xs font-medium whitespace-nowrap shrink-0 ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

import React from 'react';
import { QUALITY_META } from '../shared/models';
import type { QualityRequirement } from '../shared/types';

interface QualitySelectorProps {
  value: QualityRequirement;
  onChange: (value: QualityRequirement) => void;
  inferred?: boolean;
}

export const QualitySelector: React.FC<QualitySelectorProps> = ({
  value,
  onChange,
  inferred = false,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-[#A7B4CC]">Quality requirement</span>
        {inferred && <span className="text-[11px] font-medium text-[#21C8E8]">Inferred</span>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {QUALITY_META.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              title={opt.description}
              className={`px-3 py-2.5 rounded-[12px] border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#8057FF]/18 border-[#8057FF]/60 text-[#F4F7FF] shadow-[0_0_20px_-8px_rgba(128,87,255,0.65)]'
                  : 'bg-[#0D1428] border-white/10 text-[#A7B4CC] hover:border-white/25 hover:text-[#F4F7FF]'
              }`}
            >
              <div className="text-xs font-semibold whitespace-nowrap truncate">{opt.label}</div>
              <div className="mt-0.5 text-[11px] text-[#71809D] line-clamp-1">{opt.description}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

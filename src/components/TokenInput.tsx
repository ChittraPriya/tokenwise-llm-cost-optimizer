import React from 'react';
import { HelpCircle } from 'lucide-react';

interface TokenInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  tooltip?: string;
  error?: string;
  inferred?: boolean;
}

export const TokenInput: React.FC<TokenInputProps> = ({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  suffix,
  tooltip,
  error,
  inferred = false,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="text-xs font-medium text-[#A7B4CC] flex items-center gap-1.5">
          <span>{label}</span>
          {tooltip && (
            <span title={tooltip} className="text-[#71809D] hover:text-[#21C8E8] cursor-help">
              <HelpCircle className="w-3.5 h-3.5" aria-label={tooltip} />
            </span>
          )}
        </label>
        {inferred && (
          <span className="text-[11px] font-medium text-[#21C8E8]">Inferred</span>
        )}
      </div>

      <div className="relative">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            onChange(Number.isFinite(parsed) ? parsed : 0);
          }}
          className={`w-full h-11 rounded-[12px] bg-[#0D1428] border px-3.5 ${
            suffix ? 'pr-14' : ''
          } text-sm font-mono-num text-[#F4F7FF] transition-colors ${
            error
              ? 'border-[#FF657A]/70 focus:border-[#FF657A]'
              : 'border-white/12 focus:border-[#21C8E8]'
          }`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#71809D] font-mono-num">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-[#FF657A]">{error}</p>}
    </div>
  );
};

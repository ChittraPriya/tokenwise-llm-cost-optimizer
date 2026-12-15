import React from 'react';
import { PROVIDERS } from '../shared/models';
import type { ProviderId } from '../shared/types';

interface ProviderSelectorProps {
  value: ProviderId;
  onChange: (provider: ProviderId) => void;
  id?: string;
}

export const ProviderSelector: React.FC<ProviderSelectorProps> = ({ value, onChange, id }) => {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value as ProviderId)}
      className="w-full h-11 rounded-[12px] bg-[#0D1428] border border-white/12 px-3.5 text-sm text-[#F4F7FF] focus:border-[#21C8E8] transition-colors cursor-pointer"
    >
      {PROVIDERS.map((p) => (
        <option key={p.id} value={p.id} className="bg-[#0D1428] text-[#F4F7FF]">
          {p.name}
        </option>
      ))}
    </select>
  );
};

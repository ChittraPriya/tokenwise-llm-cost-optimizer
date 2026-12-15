import React from 'react';
import { getModelsByProvider } from '../shared/models';
import type { ProviderId } from '../shared/types';

interface ModelSelectorProps {
  provider: ProviderId;
  value: string;
  onChange: (modelId: string) => void;
  id?: string;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  provider,
  value,
  onChange,
  id,
}) => {
  const models = getModelsByProvider(provider);

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-11 rounded-[12px] bg-[#0D1428] border border-white/12 px-3.5 text-sm text-[#F4F7FF] focus:border-[#21C8E8] transition-colors cursor-pointer"
    >
      {models.map((m) => (
        <option key={m.id} value={m.id} className="bg-[#0D1428] text-[#F4F7FF]">
          {m.name} (${m.inputPricePer1M} / ${m.outputPricePer1M} per 1M)
        </option>
      ))}
    </select>
  );
};

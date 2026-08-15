import React from 'react';

interface SkillChipProps {
  name: string;
  variant: 'matched' | 'missing';
}

export const SkillChip: React.FC<SkillChipProps> = ({ name, variant }) => {
  const isMatched = variant === 'matched';
  const colorClass = isMatched 
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
    : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <span className={`inline-flex items-center rounded-xl border px-3 py-1 text-xs font-semibold tracking-wide ${colorClass}`}>
      {name}
    </span>
  );
};

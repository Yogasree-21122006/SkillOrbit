import React from 'react';

interface ScoreBadgeProps {
  score: number;
}

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
  let badgeColor = 'bg-red-50 text-red-700 border-red-200';
  
  if (score >= 80) {
    badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (score >= 60) {
    badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
  }

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeColor}`}>
      {score}% Match
    </span>
  );
};

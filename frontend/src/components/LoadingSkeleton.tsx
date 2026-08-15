import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 animate-pulse-slow">
      <div className="h-6 bg-slate-200 rounded-lg w-1/3"></div>
      <div className="h-4 bg-slate-200 rounded-lg w-full"></div>
      <div className="h-4 bg-slate-200 rounded-lg w-5/6"></div>
      <div className="h-4 bg-slate-200 rounded-lg w-2/3"></div>
    </div>
  );
};

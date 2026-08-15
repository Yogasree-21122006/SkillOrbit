import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AlertBannerProps {
  type: 'success' | 'error';
  message: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ type, message }) => {
  const isSuccess = type === 'success';
  const colorClass = isSuccess 
    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
    : 'bg-red-50 text-red-800 border-red-200';
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${colorClass}`}>
      <Icon className={`h-5 w-5 shrink-0 ${isSuccess ? 'text-emerald-600' : 'text-red-600'}`} />
      <div>
        <p className="font-semibold">{isSuccess ? 'Success' : 'Error'}</p>
        <p className="mt-0.5">{message}</p>
      </div>
    </div>
  );
};

import React from 'react';

interface QuestionCardProps {
  questionText: string;
  questionType: string;
  index: number;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ questionText, questionType, index }) => {
  return (
    <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6">
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs font-semibold text-slate-400 uppercase">Question {index + 1}</span>
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 capitalize">
          {questionType}
        </span>
      </div>
      <p className="text-base font-semibold text-slate-800 leading-relaxed">
        {questionText}
      </p>
    </div>
  );
};

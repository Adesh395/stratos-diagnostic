import React from 'react';
import { CheckIcon } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const STEPS = [
  'Configure',
  'Upload SOPs',
  'Diagnostic',
  'Refine',
  'Export',
];

export default function Stepper() {
  const { currentStep } = useApp();

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((label, i) => {
        const stepNum = i + 1;
        const active = currentStep === stepNum;
        const completed = currentStep > stepNum;

        return (
          <React.Fragment key={stepNum}>
            <div className="flex items-center gap-2">
              <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-200
                ${completed
                  ? 'bg-blue-600 text-white'
                  : active
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                {completed ? <CheckIcon size={12} strokeWidth={3} /> : stepNum}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${
                active ? 'text-slate-800' : completed ? 'text-slate-500' : 'text-slate-400'
              }`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 mx-3 h-px min-w-[20px] max-w-[60px] transition-all duration-300
                ${currentStep > stepNum ? 'bg-blue-400' : 'bg-slate-200'}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

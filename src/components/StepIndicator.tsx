import { Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: 1 | 2 | 3;
  onStepClick?: (step: 1 | 2 | 3) => void;
}

const STEPS = [
  { num: 1 as const, label: 'Input Method' },
  { num: 2 as const, label: 'Workload Details' },
  { num: 3 as const, label: 'Review & Analyze' },
];

export function StepIndicator({ currentStep, onStepClick }: StepIndicatorProps) {
  const progressPct = currentStep === 1 ? 33 : currentStep === 2 ? 66 : 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 sm:gap-4">
          {STEPS.map((step, idx) => {
            const isCompleted = currentStep > step.num;
            const isActive = currentStep === step.num;
            const canClick = onStepClick && step.num < currentStep;

            return (
              <div key={step.num} className="flex items-center gap-2 sm:gap-4">
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && onStepClick(step.num)}
                  className={`flex items-center gap-2 text-left transition-colors ${
                    canClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : isActive
                          ? 'bg-[#111827] text-white'
                          : 'border border-gray-300 bg-white text-gray-500'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.num}
                  </span>
                  <span
                    className={`text-xs font-medium sm:text-sm ${
                      isActive
                        ? 'text-[#111827]'
                        : isCompleted
                          ? 'text-emerald-700'
                          : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div className="hidden h-px w-8 bg-gray-200 sm:block" />
                )}
              </div>
            );
          })}
        </div>
        <span className="font-mono text-xs text-gray-500">
          Step {currentStep} of 3
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-[#111827] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}

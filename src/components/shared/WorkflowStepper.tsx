import { ChevronRight } from 'lucide-react';

export interface WorkflowStepItem {
  id: string;
  step: number;
  label: string;
  hint?: string;
  onClick?: () => void;
}

interface WorkflowStepperProps {
  title?: string;
  steps: WorkflowStepItem[];
  activeStepId?: string;
  activeStepNumber?: number;
}

export function WorkflowStepper({
  title,
  steps,
  activeStepId,
  activeStepNumber,
}: WorkflowStepperProps) {
  return (
    <div className="bg-white border border-[#DAE6E6] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3">
      {title && (
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A6066] mb-2">
          {title}
        </div>
      )}
      <ol className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {steps.map((s, idx) => {
          const isCurrent =
            (activeStepId && s.id === activeStepId) ||
            (typeof activeStepNumber === 'number' && s.step === activeStepNumber);
          const isDone =
            typeof activeStepNumber === 'number' && s.step < activeStepNumber;
          const clickable = Boolean(s.onClick);

          const body = (
            <span className="inline-flex items-center gap-2 min-w-0">
              <span
                className={`w-6 h-6 rounded-full text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0 ${
                  isCurrent
                    ? 'bg-[#0F766E] text-white'
                    : isDone
                      ? 'bg-[#E6F4F3] text-[#0F766E]'
                      : 'bg-[#EEF4F4] text-[#4A6066]'
                }`}
              >
                {s.step}
              </span>
              <span className="flex flex-col text-left leading-tight">
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    isCurrent ? 'text-[#0F2429]' : isDone ? 'text-[#0F766E]' : 'text-[#4A6066]'
                  }`}
                >
                  {s.label}
                </span>
                {s.hint && (
                  <span className="text-[10px] text-[#4A6066]/80 whitespace-nowrap hidden sm:inline">
                    {s.hint}
                  </span>
                )}
              </span>
            </span>
          );

          return (
            <li key={s.id} className="inline-flex items-center gap-1.5 shrink-0">
              {clickable ? (
                <button
                  type="button"
                  onClick={s.onClick}
                  className={`min-h-[40px] px-2.5 rounded-xl transition-colors ${
                    isCurrent
                      ? 'bg-[#F0FDFA] ring-1 ring-[#0F766E]/30'
                      : 'hover:bg-[#F6FAFA]'
                  }`}
                >
                  {body}
                </button>
              ) : (
                <div
                  className={`min-h-[40px] px-2.5 rounded-xl inline-flex items-center ${
                    isCurrent ? 'bg-[#F0FDFA] ring-1 ring-[#0F766E]/30' : ''
                  }`}
                >
                  {body}
                </div>
              )}
              {idx < steps.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-[#CBD8D8] shrink-0" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

import { Check } from 'lucide-react';

/**
 * Dải bước luồng học 15 phút (VIỆC 6) — hiện thường trực trong shell,
 * không giấu trong modal giáo viên. Cả 5 bước đều bấm tới được;
 * bấm bước trước chỉ điều hướng xem lại, không xóa dự đoán đã khóa.
 */
export type LessonStep = 1 | 2 | 3 | 4 | 5;

export const LESSON_STEPS: ReadonlyArray<{
  step: LessonStep;
  shortLabel: string;
  ariaLabel: string;
}> = [
  { step: 1, shortLabel: 'Chọn tỉnh', ariaLabel: 'Bước 1: Chọn tỉnh' },
  { step: 2, shortLabel: 'Xem vùng', ariaLabel: 'Bước 2: Xem vùng nguy cơ mô phỏng trên bản đồ' },
  { step: 3, shortLabel: 'Dự đoán', ariaLabel: 'Bước 3: Khóa dự đoán trước khi chạy mô phỏng' },
  {
    step: 4,
    // Nhãn ngắn để chip hẹp không vỡ chữ kiểu "GP/S"; GPS vẫn đủ trong ariaLabel.
    shortLabel: 'Chạy thử',
    ariaLabel: 'Bước 4: Chạy mô phỏng hoặc GPS xét hướng và khoảng cách',
  },
  {
    step: 5,
    shortLabel: 'Hành động',
    ariaLabel: 'Bước 5: Hành động và thẻ gia đình mô phỏng khi đủ điều kiện',
  },
];

interface LessonStepStripProps {
  /** Bước đang xem/đang làm (1-5). */
  currentStep: LessonStep;
  /** Bước đã hoàn thành — đánh dấu ✓, vẫn bấm quay lại được. */
  completedSteps: ReadonlyArray<boolean>;
  onSelectStep: (step: LessonStep) => void;
  className?: string;
}

export function LessonStepStrip({
  currentStep,
  completedSteps,
  onSelectStep,
  className = '',
}: LessonStepStripProps) {
  return (
    <nav
      aria-label="Luồng học 15 phút: 5 bước"
      data-testid="lesson-step-strip"
      className={`lesson-step-strip ${className}`}
    >
      <ol className="flex min-w-0 items-stretch gap-1">
        {LESSON_STEPS.map(({ step, shortLabel, ariaLabel }) => {
          const isCurrent = step === currentStep;
          const isDone = completedSteps[step - 1] === true;
          return (
            <li key={step} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onSelectStep(step)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${ariaLabel}${isDone ? ' (đã xong, bấm để xem lại)' : ''}`}
                data-step={step}
                data-done={isDone || undefined}
                className={`flex min-h-[44px] w-full cursor-pointer flex-col items-center justify-center gap-0 rounded-lg border px-1 py-1 text-center leading-tight ${
                  isCurrent
                    ? 'border-[#0f766e] bg-[#0f766e] text-white'
                    : isDone
                      ? 'border-[#0f766e] bg-[#ecfdf5] text-[#064e3b]'
                      : 'border-slate-300 bg-white/95 text-slate-800'
                }`}
              >
                <span className="inline-flex items-center gap-0.5 text-xs font-extrabold tabular-nums">
                  {isDone && !isCurrent ? (
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : null}
                  {step}
                </span>
                <span className="max-w-full break-words text-center text-xs font-bold leading-tight [hyphens:none]">
                  {shortLabel}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

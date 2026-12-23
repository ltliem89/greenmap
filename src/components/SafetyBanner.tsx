import { AlertTriangle } from 'lucide-react';
import { COMPACT_BANNER_TEXT } from '../lib/copyAndBudget';

export function SafetyBanner() {
  return (
    <div
      className="safety-banner w-full bg-[#fef3c7] text-[#451a03] border-b border-[#b45309] px-3 py-1.5 sm:px-6"
      role="note"
      aria-label="Thông báo mô phỏng học tập bắt buộc"
    >
      {/* Banner text wraps, never truncates, at every viewport width. */}
      <div className="max-w-[1280px] mx-auto flex flex-wrap items-center gap-x-3 gap-y-0.5">
        <div className="flex min-w-0 items-start gap-1.5 text-xs sm:text-sm font-bold leading-tight tracking-tight">
          <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0 text-[#92400e]" aria-hidden="true" />
          <span className="break-words">{COMPACT_BANNER_TEXT}</span>
        </div>
        <span className="text-xs font-medium leading-tight text-[#78350f] break-words">
          Hiệu quả CHƯA ĐO · Bản tin chính thức luôn thắng
        </span>
      </div>
    </div>
  );
}

import { AlertTriangle } from 'lucide-react';
import { COMPACT_BANNER_TEXT } from '../lib/copyAndBudget';

export function SafetyBanner() {
  return (
    <div
      className="safety-banner w-full bg-[#fef3c7] text-[#451a03] border-b border-[#b45309] px-3 py-1.5 sm:px-6"
      role="note"
      aria-label="Thông báo mô phỏng học tập bắt buộc"
    >
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold leading-tight tracking-tight min-w-0">
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#92400e]" aria-hidden="true" />
          <span className="truncate">{COMPACT_BANNER_TEXT}</span>
        </div>
        <span className="hidden md:inline shrink-0 text-xs font-medium text-[#78350f]">
          Hiệu quả CHƯA ĐO · Bản tin chính thức luôn thắng
        </span>
      </div>
    </div>
  );
}


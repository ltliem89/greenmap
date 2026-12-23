import { AlertTriangle } from 'lucide-react';
import { ALERT_BANNER } from '../lib/alertEngine';

export function SafetyBanner() {
  return (
    <div
      className="safety-banner w-full bg-[#fef3c7] text-[#451a03] border-b border-[#b45309] px-3 py-2 sm:px-6"
      role="note"
      aria-label="Thông báo mô phỏng học tập bắt buộc"
    >
      <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold leading-tight tracking-tight">
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#92400e]" aria-hidden="true" />
          <span>{ALERT_BANNER}</span>
        </div>
        <p className="text-[11px] sm:text-xs font-medium text-[#78350f] leading-tight">
          Vùng nguy cơ mẫu · Hiệu quả CHƯA ĐO · Bản tin chính quyền/nhà trường luôn thắng
        </p>
      </div>
    </div>
  );
}

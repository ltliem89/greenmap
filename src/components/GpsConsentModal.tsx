import { useEffect } from 'react';
import { Compass, MapPin, ShieldCheck, Smartphone, X } from 'lucide-react';

interface GpsConsentModalProps {
  open: boolean;
  provinceName?: string;
  provinceAccent?: string;
  onConfirmBoth: () => void;
  onUseSimulation: () => void;
  onCancel: () => void;
}

export function GpsConsentModal({
  open,
  provinceName,
  provinceAccent = '#0f766e',
  onConfirmBoth,
  onUseSimulation,
  onCancel,
}: GpsConsentModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gps-consent-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border-2 bg-[#fffdf7] p-5 shadow-2xl sm:p-6"
        style={{ borderColor: provinceAccent }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: provinceAccent }}>
              {provinceName ? `Khu vực: ${provinceName}` : 'GreenMap Mô phỏng học tập'}
            </p>
            <h2 id="gps-consent-title" className="mt-0.5 text-lg font-extrabold leading-snug text-[#4a2c14] sm:text-xl">
              Cho phép sử dụng GPS và cảm biến để thử nghiệm?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng hộp thoại xin quyền GPS và cảm biến"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b4423] hover:bg-[#f5ebd9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#6b4423]">
          GreenMap là <strong>mô phỏng học tập — không phải cảnh báo thật</strong>. Bạn có thể tự chọn bật GPS/cảm biến
          hoặc dùng mô phỏng ngay trên bản đồ:
        </p>

        <ul className="mt-4 space-y-2.5 text-sm leading-snug text-[#4a2c14]">
          <li className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: provinceAccent }} aria-hidden="true" />
            <span>
              <strong>GPS trên máy:</strong> chỉ dùng tính khoảng cách và hướng so với vùng mô phỏng ngay trên trình duyệt.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: provinceAccent }} aria-hidden="true" />
            <span>
              <strong>Cảm biến góc nghiêng &amp; la bàn tham khảo:</strong> độ nghiêng điện thoại không phải độ dốc mặt đường; la bàn chỉ hiển thị tham khảo, không dùng tính cảnh báo.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Compass className="mt-0.5 h-4 w-4 shrink-0" style={{ color: provinceAccent }} aria-hidden="true" />
            <span>
              <strong>Ước tính mưa:</strong> mặc định ứng dụng hỏi Open-Meteo theo tâm tỉnh đã làm tròn ~5 km, không gửi tọa độ GPS của em. Tùy chọn “mưa gần khu vực của em” mặc định tắt.
            </span>
          </li>
          <li className="flex items-start gap-2.5 border-t border-[#efe3cc] pt-2 text-xs text-[#6b4423]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" aria-hidden="true" />
            <span>
              Tính trên máy — tọa độ GPS không lưu, không gửi đi để tính cảnh báo. Bản đồ nền OpenStreetMap chỉ nhận vùng bản đồ đang xem. Có thể tắt bất kỳ lúc nào.
            </span>
          </li>
        </ul>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onUseSimulation}
            className="min-h-[46px] cursor-pointer whitespace-nowrap rounded-xl border border-[#d6c2a1] bg-white px-4 py-2.5 text-sm font-semibold text-[#4a2c14] hover:bg-[#faf2e4]"
          >
            Dùng mô phỏng trên bản đồ
          </button>
          <button
            type="button"
            onClick={onConfirmBoth}
            style={{ backgroundColor: provinceAccent }}
            className="min-h-[46px] cursor-pointer whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-bold text-white hover:brightness-95"
          >
            Cho phép cảm biến &amp; GPS
          </button>
        </div>
      </div>
    </div>
  );
}

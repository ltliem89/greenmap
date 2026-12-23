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
  provinceAccent = '#1e6b3a',
  onConfirmBoth,
  onUseSimulation,
  onCancel,
}: GpsConsentModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1300] bg-[#2b1a0c]/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gps-consent-title"
    >
      <div className="bg-[#fffdf7] border-2 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl" style={{ borderColor: provinceAccent }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: provinceAccent }}>
              {provinceName ? `Khu vực: ${provinceName}` : 'GreenMap An toàn'}
            </p>
            <h2 id="gps-consent-title" className="text-lg sm:text-xl font-extrabold text-[#4a2c14] mt-0.5 leading-snug">
              Cho phép sử dụng cảm biến và GPS?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng hộp thoại đề nghị cảm biến và GPS"
            className="w-9 h-9 rounded-full hover:bg-[#f5ebd9] flex items-center justify-center text-[#6b4423] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-sm text-[#6b4423] leading-relaxed">
          Khi em chọn vị trí tại <strong>{provinceName ?? 'tỉnh này'}</strong>, GreenMap đề nghị cho phép dùng định vị và cảm biến của thiết bị để bảo vệ đường đi học:
        </p>

        <ul className="mt-4 space-y-2.5 text-sm text-[#4a2c14] leading-snug">
          <li className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: provinceAccent }} aria-hidden="true" />
            <span>
              <strong>GPS định vị:</strong> đo khoảng cách và hướng di chuyển để cảnh báo sớm khi tiến gần vùng sạt lở, đường trơn trượt và kiểm tra mưa tại chỗ/lân cận.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Smartphone className="w-4 h-4 mt-0.5 shrink-0" style={{ color: provinceAccent }} aria-hidden="true" />
            <span>
              <strong>Cảm biến độ nghiêng &amp; chuyển động:</strong> phát hiện đoạn dốc cao, rung lắc hoặc trượt chân khi mặt đường ướt mưa.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Compass className="w-4 h-4 mt-0.5 shrink-0" style={{ color: provinceAccent }} aria-hidden="true" />
            <span>
              <strong>Bài tập &amp; điểm dự phòng:</strong> gợi ý điểm trường, UBND, trạm y tế gần nhất và bài tập tình huống khi ở gần vùng sạt lở định kỳ.
            </span>
          </li>
          <li className="flex items-start gap-2.5 pt-1 border-t border-[#efe3cc] text-xs text-[#6b4423]">
            <ShieldCheck className="w-4 h-4 mt-0.5 text-[#1e6b3a] shrink-0" aria-hidden="true" />
            <span>
              Tính toán hoàn toàn trên thiết bị, <strong>không lưu và không gửi tọa độ</strong> lên máy chủ. Có thể tắt bất kỳ lúc nào.
            </span>
          </li>
        </ul>

        <div className="mt-5 flex flex-col sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onUseSimulation}
            className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#d6c2a1] bg-white text-[#4a2c14] text-sm font-semibold hover:bg-[#faf2e4] cursor-pointer whitespace-nowrap"
          >
            Dùng mô phỏng trên bản đồ
          </button>
          <button
            type="button"
            onClick={onConfirmBoth}
            style={{ backgroundColor: provinceAccent }}
            className="min-h-[46px] px-5 py-2.5 rounded-xl text-white text-sm font-bold hover:brightness-95 cursor-pointer whitespace-nowrap"
          >
            Cho phép cảm biến &amp; GPS
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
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
  const panelRef = useRef<HTMLDivElement>(null);
  // onCancel thường là hàm inline ở App: giữ qua ref để effect focus chỉ
  // chạy khi mở/đóng, không reset focus mỗi lần App render lại.
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  // Focus ban đầu vào hộp thoại, bẫy Tab trong hộp thoại, đóng thì trả
  // focus về phần tử đã mở (nút GPS) — không để focus rơi ra nền inert.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panelRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancelRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusable.length === 0) {
        e.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-950/60"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top))',
        paddingRight: 'max(1rem, env(safe-area-inset-right))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1rem, env(safe-area-inset-left))',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gps-consent-title"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border-2 bg-[#fffdf7] p-5 shadow-2xl outline-none sm:p-6"
        style={{
          borderColor: provinceAccent,
          // Tai thỏ/home indicator ăn hơn 1rem mỗi phía thì trừ thêm,
          // không để hộp thoại tràn khỏi vùng an toàn.
          maxHeight:
            'calc(100dvh - max(2rem, env(safe-area-inset-top) + env(safe-area-inset-bottom)))',
        }}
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
            className="min-h-[46px] min-w-0 flex-1 cursor-pointer break-words rounded-xl border border-[#d6c2a1] bg-white px-4 py-2.5 text-sm font-semibold leading-tight text-[#4a2c14] hover:bg-[#faf2e4]"
          >
            Dùng mô phỏng trên bản đồ
          </button>
          <button
            type="button"
            onClick={onConfirmBoth}
            style={{ backgroundColor: provinceAccent }}
            className="min-h-[46px] min-w-0 flex-1 cursor-pointer break-words rounded-xl px-5 py-2.5 text-sm font-bold leading-tight text-white hover:brightness-95"
          >
            Cho phép cảm biến &amp; GPS
          </button>
        </div>
      </div>
    </div>
  );
}

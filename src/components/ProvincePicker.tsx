import { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, ChevronUp, CloudRain, Lock, Navigation, Radar } from 'lucide-react';
import {
  getProvinceAssignments,
  LOCKED_PROVINCES,
  OPEN_PROVINCES,
} from '../data/greenmapData';
import type { AssignmentProgress, OpenProvinceId, Province } from '../types';
import { GreenMapLogo } from './GreenMapLogo';
import { VietnamAtlasSvg } from './VietnamAtlasSvg';

interface ProvincePickerProps {
  onOpenProvince: (id: OpenProvinceId) => void;
  onOpenTeacherGuide: () => void;
  activeSessionProvinceName?: string | null;
  onStopActiveSession?: () => void;
  assignmentProgress: Record<string, AssignmentProgress>;
  appVersion: string;
  onClearAssignmentProgress: () => void;
}

export function ProvincePicker({
  onOpenProvince,
  onOpenTeacherGuide,
  activeSessionProvinceName,
  onStopActiveSession,
  assignmentProgress,
  appVersion,
  onClearAssignmentProgress,
}: ProvincePickerProps) {
  const [lockedDialog, setLockedDialog] = useState<string | null>(null);
  const [showAllLocked, setShowAllLocked] = useState(false);
  const [confirmClearProgress, setConfirmClearProgress] = useState(false);
  const hasAssignmentProgress = Object.keys(assignmentProgress).length > 0;

  useEffect(() => {
    if (!lockedDialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLockedDialog(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lockedDialog]);

  const handleOpen = (p: Province) => {
    if (p.status === 'open') {
      onOpenProvince(p.id as OpenProvinceId);
    } else {
      setLockedDialog(p.name);
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3 sm:py-4">
      {/* Faithful GreenMap Brand Header */}
      <header className="mb-4 sm:mb-5 flex flex-col gap-2.5 border-b border-[#e8dbc4] pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <GreenMapLogo />
          <button
            type="button"
            onClick={onOpenTeacherGuide}
            className="min-h-[44px] min-w-[44px] cursor-pointer break-words px-4 py-2 rounded-lg border border-[#0f766e] bg-[#fffdf7] text-[#0f766e] text-sm font-semibold hover:bg-teal-50 inline-flex items-center justify-center gap-2 text-center shrink-0 transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Góc giáo viên
          </button>
        </div>

        <div className="max-w-[820px]">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4a2c14] tracking-tight text-balance">
            Bản đồ mô phỏng học tập phòng tránh sạt lở &amp; trơn trượt
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#6b4423] leading-relaxed">
            Chọn <strong>Lạng Sơn</strong>, <strong>An Giang</strong> hoặc <strong>Cần Thơ</strong> để xem bản đồ mô phỏng, thử kịch bản cảnh báo theo hướng di chuyển, kiểm tra ước tính mưa theo ô lưới rộng và <strong>chơi tình huống hình ảnh hai tầng</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#4a2c14] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-[#0f766e]" aria-hidden="true" />
            Lọc theo hướng di chuyển
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CloudRain className="w-4 h-4 text-[#0284c7]" aria-hidden="true" />
            Ước tính mưa theo mô hình
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Radar className="w-4 h-4 text-[#c40000]" aria-hidden="true" />
            Cảnh báo mô phỏng 3 mức
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#7c3aed]" aria-hidden="true" />
            Game tình huống hình ảnh
          </span>
        </div>
      </header>

      {activeSessionProvinceName && onStopActiveSession && (
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-[#fff7ed] border border-[#d95f00] rounded-xl px-4 py-3 text-sm text-[#4a2c14]"
          role="status"
        >
          <span>
            Phiên theo dõi tại <strong>{activeSessionProvinceName}</strong> đang hoạt động.
          </span>
          <button
            type="button"
            onClick={onStopActiveSession}
            className="min-h-[44px] min-w-[44px] break-words px-4 py-2 rounded-lg bg-[#d95f00] text-white font-semibold hover:bg-[#b44c00] transition-colors text-center shrink-0 cursor-pointer"
          >
            Tắt phiên ngay
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Exact GreenMap Vietnam 34-province SVG */}
        <div className="lg:col-span-6 flex">
          <VietnamAtlasSvg
            onOpenProvince={onOpenProvince}
            onSelectLocked={(label) => setLockedDialog(label ?? 'Tỉnh/thành này')}
          />
        </div>

        {/* Right: 3 Hero Province Cards matching GreenMap HTML accent colors + 31 locked */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <section aria-labelledby="open-provinces-heading">
            <h2 id="open-provinces-heading" className="text-lg font-extrabold text-[#4a2c14] mb-3">
              3 tỉnh/thành trọng điểm đang mở
            </h2>
            <div className="flex flex-col gap-3.5">
              {OPEN_PROVINCES.map((p) => {
                const accent = p.theme?.accent ?? '#1e6b3a';
                const soft = p.theme?.soft ?? '#eaf4ec';
                const assignments = getProvinceAssignments(p.id);
                const doneCount = assignments.filter((a) => assignmentProgress[a.id]?.completed).length;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleOpen(p)}
                    style={{ borderColor: accent }}
                    className="min-h-[44px] min-w-[44px] w-full break-words text-left bg-[#fffdf7] border-2 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span
                          className="text-lg font-extrabold leading-tight"
                          style={{ color: accent }}
                        >
                          {p.name}
                        </span>
                        <span className="text-xs font-semibold text-[#6b4423]">
                          · {p.regionLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#4a2c14] leading-snug">
                        {p.hazardSummary}
                      </p>
                      <p className="mt-1.5 text-xs text-[#6b4423] leading-relaxed">
                        {p.localNote}
                      </p>
                      <div className="mt-2.5 text-xs font-semibold" style={{ color: accent }}>
                        Mở bản đồ mô phỏng · {assignments.length} bộ game tình huống (4 màn)
                        {doneCount > 0 ? ` · đã chơi ${doneCount}/${assignments.length}` : ''}
                      </div>
                    </div>
                    <span
                      className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center transition-transform group-hover:translate-x-0.5"
                      style={{ backgroundColor: soft, color: accent }}
                      aria-hidden="true"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 31 locked provinces */}
          <section
            aria-labelledby="locked-provinces-heading"
            className="bg-[#f7efe0] border border-[#dfcfb2] rounded-2xl p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="locked-provinces-heading"
                  className="text-base font-bold text-[#4a2c14] flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-[#6b4423] shrink-0" aria-hidden="true" />
                  <span>{LOCKED_PROVINCES.length} tỉnh/thành khác — đang khóa</span>
                </h2>
                <p className="mt-1 text-sm text-[#6b4423] leading-snug">
                  Chưa có gói dữ liệu sạt lở &amp; bài tập địa phương trong bản này. Không có nghĩa là địa phương không có nguy cơ thiên tai.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllLocked((prev) => !prev)}
                aria-expanded={showAllLocked}
                className="min-h-[44px] min-w-[44px] break-words px-3.5 py-2 rounded-lg bg-[#fffdf7] border border-[#d6c2a1] text-sm font-semibold text-[#4a2c14] hover:bg-white inline-flex items-center justify-center gap-1 text-center shrink-0 cursor-pointer"
              >
                {showAllLocked ? 'Thu gọn' : 'Xem 31 tỉnh'}
                {showAllLocked ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {showAllLocked && (
              <div className="mt-4 pt-3 border-t border-[#e2d2b6] grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LOCKED_PROVINCES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLockedDialog(p.name)}
                    aria-disabled="true"
                    className="min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-lg bg-[#fffdf7] border border-dashed border-[#c9b38f] text-left text-xs sm:text-sm text-[#6b4423] hover:bg-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0 text-[#8a6a4a]" aria-hidden="true" />
                    <span className="min-w-0 break-words">{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="text-xs text-[#6b4423] leading-relaxed px-1 space-y-1">
            <p>
              Vào tỉnh sẽ mở trực tiếp bản đồ mô phỏng ở chế độ tắt GPS — em có thể tự chọn bật GPS/cảm biến sau hoặc thử ngay bằng nút <strong>Mô phỏng di chuyển</strong>.
            </p>
            <p>
              Tính trên máy — tọa độ GPS không lưu, không gửi đi để tính cảnh báo mô phỏng. Bản đồ nền OpenStreetMap chỉ nhận vùng đang xem.
            </p>
            <p>GreenMap v{appVersion} · MÔ PHỎNG HỌC TẬP · Hiệu quả CHƯA ĐO.</p>
            {hasAssignmentProgress &&
              (confirmClearProgress ? (
                <p className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-semibold text-[#9a3412]">
                    Xóa toàn bộ tiến độ bài tập lưu trên máy này?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAssignmentProgress();
                      setConfirmClearProgress(false);
                    }}
                    className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg bg-[#9a3412] px-3 text-sm font-bold text-white"
                  >
                    Xóa tiến độ
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearProgress(false)}
                    className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg border border-[#d6c2a1] bg-[#fffdf7] px-3 text-sm font-bold text-[#4a2c14]"
                  >
                    Giữ lại
                  </button>
                </p>
              ) : (
                <p className="pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmClearProgress(true)}
                    className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg border border-[#d6c2a1] bg-[#fffdf7] px-3 text-sm font-semibold text-[#4a2c14] hover:bg-white"
                  >
                    Xóa tiến độ bài tập trên máy này
                  </button>
                </p>
              ))}
          </div>
        </div>
      </div>

      {/* Locked province explanation dialog */}
      {lockedDialog && (
        <div
          className="fixed inset-0 z-[1200] bg-[#2b1a0c]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="locked-dialog-title"
        >
          <div className="bg-[#fffdf7] border-2 border-[#d6c2a1] rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 id="locked-dialog-title" className="text-lg font-extrabold text-[#4a2c14] flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#6b4423] shrink-0" aria-hidden="true" />
              <span>{lockedDialog} — đang khóa</span>
            </h3>
            <p className="mt-3 text-sm sm:text-base text-[#6b4423] leading-relaxed">
              Hiện tại GreenMap chỉ mở <strong>bản đồ MÔ PHỎNG học tập</strong> tại <strong>Lạng Sơn, An Giang</strong> và <strong>Cần Thơ</strong>: vùng nguy cơ mẫu, kịch bản di chuyển mô phỏng, ước tính mưa theo mô hình và bài tập địa phương. Đây là mô phỏng học tập, không phải cảnh báo thật; hiệu quả CHƯA ĐO. Các tỉnh khác đang khóa không có nghĩa là không có nguy cơ thiên tai.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setLockedDialog(null)}
                className="min-h-[44px] min-w-[44px] break-words px-5 py-2.5 rounded-lg bg-[#1e6b3a] text-center text-white font-semibold hover:bg-[#17552e] cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

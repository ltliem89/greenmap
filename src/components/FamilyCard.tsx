import { Check, Users } from 'lucide-react';
import { LEVEL_COPY, LEVEL_RANK } from '../lib/alertEngine';
import type { AlertResult, FamilyEvent } from '../types';

interface FamilyCardProps {
  events: FamilyEvent[];
  alert: AlertResult;
  studentOptIn: boolean;
  familyOptIn: boolean;
  onToggleStudentOptIn: (val: boolean) => void;
  onToggleFamilyOptIn: (val: boolean) => void;
  onAcknowledgeEvent: (occurredAt: string) => void;
  onClearEvents: () => void;
}

export function FamilyCard({
  events,
  alert,
  studentOptIn,
  familyOptIn,
  onToggleStudentOptIn,
  onToggleFamilyOptIn,
  onAcknowledgeEvent,
  onClearEvents,
}: FamilyCardProps) {
  const bothOptIn = studentOptIn && familyOptIn;
  const isAtLeastWarn = LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN;

  return (
    <section
      aria-labelledby="family-section-heading"
      data-testid="family-section"
      className="bg-white border border-slate-300 rounded-xl p-4 sm:p-5 space-y-4"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 id="family-section-heading" className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#9a3412] shrink-0" aria-hidden="true" />
            <span>Gia đình nhận sự kiện cảnh báo — mô phỏng</span>
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          Chỉ tạo <strong>thẻ sự kiện mô phỏng</strong> khi vào 1–2 km đang hướng tới (hoặc leo mức mạnh/dừng) và đủ opt-in cả hai phía. Không tọa độ, không theo dõi liên tục, không nhập số điện thoại thật.
        </p>
      </div>

      {/* Separate two-party opt-in switches (default OFF) */}
      <div className="space-y-2.5 pt-2 border-t border-slate-200">
        <label className="flex items-center justify-between gap-3 min-h-[48px] cursor-pointer">
          <span className="text-sm text-slate-800 leading-snug">
            <strong>Học sinh</strong> đồng ý chia sẻ sự kiện (mô phỏng)
          </span>
          <input
            type="checkbox"
            checked={studentOptIn}
            onChange={(e) => onToggleStudentOptIn(e.target.checked)}
            className="w-5 h-5 accent-[#9a3412] shrink-0 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-3 min-h-[48px] cursor-pointer">
          <span className="text-sm text-slate-800 leading-snug">
            <strong>Gia đình</strong> đồng ý nhận sự kiện (mô phỏng)
          </span>
          <input
            type="checkbox"
            checked={familyOptIn}
            onChange={(e) => onToggleFamilyOptIn(e.target.checked)}
            className="w-5 h-5 accent-[#9a3412] shrink-0 cursor-pointer"
          />
        </label>
      </div>

      <p className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-lg px-3 py-2">
        Trạng thái opt-in hai phía: {bothOptIn ? 'ĐÃ BẬT (mô phỏng)' : 'CHƯA ĐỦ — không tạo thẻ sự kiện'}
      </p>

      {/* Muted preview when at WARN+ without full opt-in */}
      {!bothOptIn && isAtLeastWarn && (
        <div className="rounded-lg border border-dashed border-slate-400 bg-slate-50 p-3.5 text-xs text-slate-700">
          <p className="font-semibold text-slate-800 mb-1">
            Xem trước mờ — CHƯA gửi sự kiện nào
          </p>
          <p className="leading-relaxed">
            Bạn đang ở mức <strong>{LEVEL_COPY[alert.level].shortLabel}</strong> nhưng một hoặc cả hai phía chưa bật opt-in, nên hệ thống không sinh thẻ gia đình. Bật đủ hai công tắc trên để xem thẻ sự kiện mô phỏng.
          </p>
        </div>
      )}

      {/* Simulated Family Event Cards */}
      {events.length > 0 ? (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-800 tabular-nums">
              Thẻ sự kiện mô phỏng ({events.length})
            </p>
            <button
              type="button"
              onClick={onClearEvents}
              className="text-xs font-medium text-slate-600 underline hover:text-slate-900 cursor-pointer"
            >
              Xóa danh sách
            </button>
          </div>

          {events.map((ev) => {
            const timeLabel = new Date(ev.occurredAt).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });
            const isDanger = ev.level === 'DANGER_STOP';
            return (
              <article
                key={`${ev.occurredAt}-${ev.eventKind}`}
                data-testid="family-event-card"
                className={`rounded-xl p-3.5 border-2 ${
                  isDanger
                    ? 'bg-[#fee2e2] border-[#991b1b] text-[#450a0a]'
                    : 'bg-[#fff7ed] border-[#c2410c] text-[#431407]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold mb-1">
                  <span>MÔ PHỎNG — CHƯA GỬI THẬT</span>
                  <span className="font-mono tabular-nums">{timeLabel}</span>
                </div>
                <p className="text-sm font-semibold leading-snug">
                  {LEVEL_COPY[ev.level].icon} {LEVEL_COPY[ev.level].shortLabel} · Dải khoảng cách: {ev.distanceBand}
                  {ev.delayed && <span className="ml-1 text-xs font-medium">(gửi bù trễ)</span>}
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  Vùng: <strong>{ev.zoneName}</strong>. {ev.nextActionForFamily}
                </p>
                <p className="mt-1.5 text-[11px] opacity-85">
                  Không chứa tọa độ · không tuyến đường · không tốc độ · không theo dõi liên tục.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {!ev.acknowledged ? (
                    <button
                      type="button"
                      onClick={() => onAcknowledgeEvent(ev.occurredAt)}
                      className="min-h-[38px] px-3 py-1 rounded-md bg-white border border-slate-400 text-xs font-semibold text-slate-900 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Đã hiểu (mô phỏng xác nhận)
                    </button>
                  ) : (
                    <span className="text-xs font-semibold inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Đã xác nhận — không nhắc lặp cùng mức
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleStudentOptIn(false);
                      onToggleFamilyOptIn(false);
                    }}
                    className="min-h-[38px] px-3 py-1 rounded-md border border-slate-500 text-xs font-medium hover:bg-white/60 cursor-pointer"
                  >
                    Tắt chia sẻ sự kiện
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-600 leading-relaxed">
          Chưa có thẻ sự kiện nào. Khi học sinh đi vào <strong>1–2 km và hướng tới</strong> vùng mô phỏng (với opt-in đã bật), thẻ sự kiện sẽ hiện ở đây. Đi xa, đi ngang hoặc đứng yên sẽ không tạo thẻ.
        </p>
      )}

      <p className="text-[11px] text-slate-600 pt-2 border-t border-slate-200 leading-snug">
        Chống lặp đề xuất: Cảnh báo 15 phút (không nhắc định kỳ) · Mạnh 10 phút · Dừng lại 5 phút · Leo mức bỏ qua cooldown.
      </p>
    </section>
  );
}

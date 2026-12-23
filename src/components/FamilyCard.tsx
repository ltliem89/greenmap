import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Eye, EyeOff, Users } from 'lucide-react';
import { LEVEL_COPY, LEVEL_RANK } from '../lib/alertEngine';
import { FAMILY_CHIPS } from '../lib/copyAndBudget';
import { FAMILY_CARD_STYLE } from '../lib/visualTokens';
import type { AlertResult, FamilyEvent } from '../types';

/** Mandatory chip pair: always shown together, never one without the other. */
function FamilyChipPair() {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className="rounded-md border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
        {FAMILY_CHIPS.card.label}
      </span>
      <span className="rounded-md border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
        {FAMILY_CHIPS.notSent.label}
      </span>
    </span>
  );
}

interface FamilyCardProps {
  events: FamilyEvent[];
  alert: AlertResult;
  studentOptIn: boolean;
  familyOptIn: boolean;
  onToggleStudentOptIn: (val: boolean) => void;
  onToggleFamilyOptIn: (val: boolean) => void;
  onAcknowledgeEvent: (occurredAt: string) => void;
  onClearEvents: () => void;
  /**
   * Tùy chọn (tương thích ngược, mặc định false): đóng băng đồng ý hai
   * phía sau khi khóa dự đoán, tới khi chốt kết quả hoặc lượt mới — đổi
   * đồng ý giữa lượt sẽ lật kết quả có/không thẻ so với dự đoán đã khóa.
   * Luồng tích hợp truyền
   * `scenarioFrozen={predictionLocked && !outcomeSnapshot}`.
   * Khi đóng băng cũng khóa "Tắt chia sẻ" (đổi đồng ý) và "Xóa danh sách"
   * (xóa bằng chứng thẻ); nút "Đã hiểu" vẫn bấm được.
   */
  scenarioFrozen?: boolean;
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
  scenarioFrozen = false,
}: FamilyCardProps) {
  const [expandedWhileUrgent, setExpandedWhileUrgent] = useState(false);
  const bothOptIn = studentOptIn && familyOptIn;
  const isAtLeastWarn = LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN;

  if (isAtLeastWarn && !expandedWhileUrgent) {
    return (
      <section
        aria-labelledby="family-section-heading"
        data-testid="family-section"
        className="flex items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-800"
      >
        <span id="family-section-heading" className="flex min-w-0 flex-wrap items-center gap-1.5 break-words font-bold">
          <span>Gia đình{events.length > 0 ? `: ${events.length} thẻ` : ''}</span>
          <FamilyChipPair />
        </span>
        <button
          type="button"
          onClick={() => setExpandedWhileUrgent(true)}
          aria-expanded={false}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 break-words rounded-md border border-slate-300 px-2.5 py-1 text-center font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>Chi tiết</span>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="family-section-heading"
      data-testid="family-section"
      className="space-y-4 rounded-xl border border-slate-300 bg-white p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 id="family-section-heading" className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Users className="h-4 w-4 shrink-0 text-[#9a3412]" aria-hidden="true" />
            <span>Gia đình — Thẻ mô phỏng</span>
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Chỉ tạo <strong>thẻ mô phỏng</strong> khi vào 1–2 km đang hướng tới và đủ <strong>đồng ý hai phía</strong>. Không tọa độ, chưa gửi thật.
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-1.5">
            <FamilyChipPair />
            <span className="rounded-md border border-slate-400 bg-white px-2 py-0.5 text-xs font-bold text-slate-800">
              {bothOptIn ? FAMILY_CHIPS.consentOk.label : FAMILY_CHIPS.consentMissing.label}
            </span>
          </p>
        </div>
        {isAtLeastWarn && (
          <button
            type="button"
            onClick={() => setExpandedWhileUrgent(false)}
            aria-label="Thu gọn mục gia đình"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md border border-slate-300 px-2 text-xs font-semibold text-slate-700"
          >
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Zero-Coordinate Envelope contrast */}
      <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-2">
        <div>
          <p className="mb-1 flex items-center gap-1 font-bold text-slate-800">
            <Eye className="h-3.5 w-3.5 text-[#0f766e]" aria-hidden="true" />
            Gia đình thấy (mô phỏng)
          </p>
          <p className="text-slate-600">Mức cảnh báo · dải khoảng cách · mã vùng mô phỏng · việc cần làm</p>
        </div>
        <div>
          <p className="mb-1 flex items-center gap-1 font-bold text-slate-800">
            <EyeOff className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            Không thấy
          </p>
          <p className="text-slate-600">Tọa độ · tuyến đường · tốc độ · lịch sử di chuyển</p>
        </div>
      </div>

      {scenarioFrozen && (
        <p
          role="status"
          className="rounded-lg border border-[#0f766e] bg-[#ecfdf5] px-3 py-2 text-xs font-semibold leading-snug text-[#064e3b]"
        >
          Đồng ý hai phía đang đóng băng theo dự đoán đã khóa: không bật/tắt được tới khi chốt kết quả hoặc lượt mới.
        </p>
      )}

      {/* Separate two-party consent switches (default OFF) */}
      <div className="space-y-2.5 border-t border-slate-200 pt-2">
        <label
          className={`flex min-h-[48px] items-center justify-between gap-3 ${
            scenarioFrozen ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
          }`}
        >
          <span className="text-sm leading-snug text-slate-800">
            <strong>Học sinh</strong> đồng ý chia sẻ sự kiện (mô phỏng)
          </span>
          <input
            type="checkbox"
            checked={studentOptIn}
            disabled={scenarioFrozen}
            onChange={(e) => onToggleStudentOptIn(e.target.checked)}
            className="h-5 w-5 shrink-0 cursor-pointer accent-[#9a3412] disabled:cursor-not-allowed"
          />
        </label>

        <label
          className={`flex min-h-[48px] items-center justify-between gap-3 ${
            scenarioFrozen ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
          }`}
        >
          <span className="text-sm leading-snug text-slate-800">
            <strong>Gia đình</strong> đồng ý nhận sự kiện (mô phỏng)
          </span>
          <input
            type="checkbox"
            checked={familyOptIn}
            disabled={scenarioFrozen}
            onChange={(e) => onToggleFamilyOptIn(e.target.checked)}
            className="h-5 w-5 shrink-0 cursor-pointer accent-[#9a3412] disabled:cursor-not-allowed"
          />
        </label>
      </div>

      <p className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
        Đồng ý hai phía: {bothOptIn ? 'ĐÃ BẬT (mô phỏng)' : 'CHƯA ĐỦ — chưa tạo thẻ'}
      </p>

      {!bothOptIn && isAtLeastWarn && (
        <div className="rounded-lg border border-dashed border-slate-400 bg-slate-50 p-3.5 text-xs text-slate-700">
          <p className="mb-1 font-semibold text-slate-800">
            Chưa tạo thẻ sự kiện nào
          </p>
          <p className="leading-relaxed">
            Đang ở mức <strong>{LEVEL_COPY[alert.level].shortLabel}</strong> nhưng thiếu đồng ý hai phía.
          </p>
        </div>
      )}

      {events.length > 0 ? (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tabular-nums text-slate-800">
              Thẻ sự kiện mô phỏng ({events.length})
            </p>
            <button
              type="button"
              disabled={scenarioFrozen}
              onClick={onClearEvents}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center break-words px-2 text-center text-xs font-medium text-slate-600 underline hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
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
            const cardToken =
              ev.level === 'DANGER_STOP'
                ? FAMILY_CARD_STYLE.DANGER_STOP
                : ev.level === 'STRONG'
                  ? FAMILY_CARD_STYLE.STRONG
                  : FAMILY_CARD_STYLE.WARN;
            return (
              <article
                key={`${ev.occurredAt}-${ev.eventKind}`}
                data-testid="family-event-card"
                style={{
                  borderColor: cardToken.border,
                  backgroundColor: cardToken.bg,
                  color: cardToken.text,
                }}
                className="rounded-xl border-2 p-3.5"
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <FamilyChipPair />
                    <span>{cardToken.badge}</span>
                  </span>
                  <span className="font-mono tabular-nums">{timeLabel}</span>
                </div>
                <p className="text-sm font-semibold leading-snug">
                  {LEVEL_COPY[ev.level].icon} {LEVEL_COPY[ev.level].shortLabel} · Dải khoảng cách: {ev.distanceBand}
                  {ev.delayed && <span className="ml-1 text-xs font-medium">(thẻ mô phỏng tạo trễ)</span>}
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  Vùng: <strong>{ev.zoneName}</strong>. {ev.nextActionForFamily}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {!ev.acknowledged ? (
                    <button
                      type="button"
                      onClick={() => onAcknowledgeEvent(ev.occurredAt)}
                      className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 break-words rounded-md border border-slate-400 bg-white px-3 py-1 text-center text-xs font-semibold text-slate-900 hover:bg-slate-50"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Đã hiểu (mô phỏng)
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Đã xác nhận — không nhắc lặp cùng mức
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={scenarioFrozen}
                    onClick={() => {
                      onToggleStudentOptIn(false);
                      onToggleFamilyOptIn(false);
                    }}
                    className="min-h-[44px] min-w-[44px] cursor-pointer break-words rounded-md border border-slate-500 px-3 py-1 text-center text-xs font-medium hover:bg-white/60 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Tắt chia sẻ sự kiện
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-xs leading-relaxed text-slate-600">
          Chưa có thẻ sự kiện nào. Khi vào <strong>1–2 km và hướng tới</strong> vùng mô phỏng (đủ đồng ý hai phía), thẻ sẽ hiện ở đây.
        </p>
      )}

      <p className="border-t border-slate-200 pt-2 text-xs leading-snug text-slate-600">
        Chờ nhắc lại đề xuất: Cảnh báo 15 phút · Mạnh 10 phút · Dừng lại 5 phút · Leo mức báo ngay.
      </p>
    </section>
  );
}

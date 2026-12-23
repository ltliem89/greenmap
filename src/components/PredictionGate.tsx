import { useState } from 'react';
import { CheckCircle2, Lock, Unlock } from 'lucide-react';
import { LEVEL_COPY, LEVEL_RANK } from '../lib/alertEngine';
import type { AlertResult } from '../types';

export type PredictionChoice = 'family_card' | 'no_card' | 'gray_unknown';

export interface LockedPrediction {
  choice: PredictionChoice;
  reason: string;
  lockedAtMs: number;
}

/**
 * Ảnh chụp kết quả tại điểm chốt: đóng băng một lần, không tính lại theo
 * trạng thái live. Sau khi chốt, đổi hướng/độ lệch/đồng ý (khi được mở
 * lại) không làm đổi kết quả đối chiếu của lượt này.
 */
export interface PredictionOutcomeSnapshot {
  /** lockedAtMs của dự đoán mà snapshot này thuộc về (chống lẫn lượt). */
  predictionLockedAtMs: number;
  choice: PredictionChoice;
  actual: PredictionChoice;
  matched: boolean;
  actualLabel: string;
  explanation: string;
  level: AlertResult['level'];
  familyEventsCount: number;
  bothOptIn: boolean;
  angleDiffDeg: number | null;
  towardStreak: number;
  frozenAtMs: number;
}

interface PredictionGateProps {
  alert: AlertResult;
  familyEventsCount: number;
  bothOptIn: boolean;
  prediction: LockedPrediction | null;
  onLockPrediction: (pred: LockedPrediction) => void;
  /**
   * Lượt mới phải do luồng cha reset đồng bộ (dừng mô phỏng + xóa thẻ +
   * xóa dự đoán, vd đổi tỉnh) — cổng này KHÔNG tự mở khóa tại chỗ, vì mở
   * khóa khi kết quả/mức cảnh báo đã hiện sẽ cho khóa lại theo đáp án.
   */
  onResetPrediction: () => void;
  /**
   * Tùy chọn (tương thích ngược): luồng cha giữ snapshot để mở đóng băng
   * tham số kịch bản sau khi chốt. Không truyền thì cổng tự giữ snapshot
   * nội bộ (App hiện remount cổng theo roundId nên lượt mới tự xóa).
   * Truyền cả `outcomeSnapshot` (kể cả null) = chế độ controlled: cha
   * phải lưu snapshot nhận qua `onFreezeOutcome` và xóa khi lượt mới.
   */
  outcomeSnapshot?: PredictionOutcomeSnapshot | null;
  onFreezeOutcome?: (snapshot: PredictionOutcomeSnapshot) => void;
}

// Chỉ nhãn kết quả, KHÔNG ghi điều kiện sinh ra kết quả: ghi sẵn điều kiện
// dưới mỗi lựa chọn là đưa đáp án cho học sinh chép theo tham số hiện tại.
const CHOICE_META: Record<PredictionChoice, { label: string }> = {
  family_card: { label: 'Có thẻ gia đình (mô phỏng)' },
  no_card: { label: 'Không sinh thẻ gia đình' },
  gray_unknown: { label: 'Chưa đủ dữ liệu (màu xám)' },
};

export function evaluatePrediction(
  choice: PredictionChoice,
  alert: AlertResult,
  familyEventsCount: number,
  bothOptIn: boolean
): { matched: boolean; actualLabel: string; explanation: string } {
  const actual: PredictionChoice =
    alert.level === 'UNKNOWN_GRAY'
      ? 'gray_unknown'
      : familyEventsCount > 0
        ? 'family_card'
        : 'no_card';

  const actualLabel = CHOICE_META[actual].label;
  const matched = choice === actual;
  const streak = Math.min(alert.towardStreak, 3);
  const angleText = alert.angleDiffDeg !== null ? `${Math.round(alert.angleDiffDeg)}°` : 'chưa rõ';

  const explanation =
    actual === 'gray_unknown'
      ? `Bộ luật trả về màu xám trung thực (chưa đủ dữ liệu tin cậy), không tự đoán an toàn và không sinh thẻ thường.`
      : actual === 'family_card'
        ? `Mức hiện tại: ${LEVEL_COPY[alert.level].shortLabel} (góc lệch ${angleText}, xác nhận ${streak}/3 mẫu). Cả hai phía đã đồng ý nên sinh ${familyEventsCount} thẻ mô phỏng (chưa gửi thật).`
        : !bothOptIn && LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN
          ? `Mức hiện tại: ${LEVEL_COPY[alert.level].shortLabel} nhưng thiếu đồng ý hai phía nên hệ thống chặn sinh thẻ gia đình.`
          : `Mức hiện tại: ${LEVEL_COPY[alert.level].shortLabel} (góc lệch ${angleText}, mẫu ${streak}/3) nên chưa đủ điều kiện sinh thẻ gia đình.`;

  return { matched, actualLabel, explanation };
}

/**
 * Chốt kết quả tại thời điểm bấm: mở cho MỌI nhánh (kể cả no_card ở mức
 * thấp/không thẻ) miễn đã có ít nhất một mẫu dữ liệu sau khi khóa dự đoán
 * (level khác OFF). Chưa chạy mô phỏng (OFF) thì chưa có kết quả để chốt
 * — không suy diễn "không thẻ" từ trạng thái chưa chạy.
 * Snapshot trả về đã Object.freeze, không sửa được sau khi chốt.
 */
export function freezePredictionOutcome(
  prediction: LockedPrediction,
  alert: AlertResult,
  familyEventsCount: number,
  bothOptIn: boolean,
  frozenAtMs: number = Date.now()
): PredictionOutcomeSnapshot | null {
  if (alert.level === 'OFF') return null;
  const actual: PredictionChoice =
    alert.level === 'UNKNOWN_GRAY'
      ? 'gray_unknown'
      : familyEventsCount > 0
        ? 'family_card'
        : 'no_card';
  const { matched, actualLabel, explanation } = evaluatePrediction(
    prediction.choice,
    alert,
    familyEventsCount,
    bothOptIn
  );
  return Object.freeze({
    predictionLockedAtMs: prediction.lockedAtMs,
    choice: prediction.choice,
    actual,
    matched,
    actualLabel,
    explanation,
    level: alert.level,
    familyEventsCount,
    bothOptIn,
    angleDiffDeg: alert.angleDiffDeg,
    towardStreak: alert.towardStreak,
    frozenAtMs,
  });
}

export function PredictionGate({
  alert,
  familyEventsCount,
  bothOptIn,
  prediction,
  onLockPrediction,
  outcomeSnapshot,
  onFreezeOutcome,
}: PredictionGateProps) {
  // Không chọn sẵn: học sinh phải tự chọn dự đoán rồi mới khóa được.
  const [draftChoice, setDraftChoice] = useState<PredictionChoice | null>(null);
  const [draftReason, setDraftReason] = useState('');
  const [internalSnapshot, setInternalSnapshot] = useState<PredictionOutcomeSnapshot | null>(null);

  // Snapshot chỉ thuộc về đúng dự đoán đã khóa của lượt này; snapshot của
  // lượt trước (lockedAtMs khác) bị bỏ qua kể cả khi cổng không remount.
  const rawSnapshot = outcomeSnapshot !== undefined ? outcomeSnapshot : internalSnapshot;
  const snapshot =
    rawSnapshot && prediction && rawSnapshot.predictionLockedAtMs === prediction.lockedAtMs
      ? rawSnapshot
      : null;

  const canFreeze = prediction !== null && snapshot === null && alert.level !== 'OFF';

  const handleFreezeOutcome = () => {
    if (!prediction || snapshot) return;
    const frozen = freezePredictionOutcome(prediction, alert, familyEventsCount, bothOptIn);
    if (!frozen) return;
    if (outcomeSnapshot === undefined) setInternalSnapshot(frozen);
    onFreezeOutcome?.(frozen);
  };

  return (
    <div
      data-testid="prediction-gate"
      className="rounded-xl border border-[#d6c2a1] bg-[#fffaf0] p-3 text-xs text-[#4a2c14]"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-extrabold">
          {prediction ? (
            <Lock className="h-3.5 w-3.5 text-[#0f766e]" aria-hidden="true" />
          ) : (
            <Unlock className="h-3.5 w-3.5 text-[#9a3412]" aria-hidden="true" />
          )}
          <span>Dự đoán trước khi chạy (khóa trước đáp án)</span>
        </p>
        {prediction && (
          <span className="break-words rounded bg-[#e6f4f1] px-1.5 py-0.5 text-xs font-bold text-[#0f3d38]">
            Đã khóa · không đổi trong lượt này
          </span>
        )}
      </div>

      {!prediction ? (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-1.5">
            {(Object.keys(CHOICE_META) as PredictionChoice[]).map((key) => {
              const selected = draftChoice === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDraftChoice(key)}
                  aria-pressed={selected}
                  className={`min-h-[44px] min-w-[44px] cursor-pointer break-words rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                    selected
                      ? 'border-[#0f766e] bg-[#e6f4f1] font-bold text-[#0f3d38]'
                      : 'border-[#dfcfb2] bg-white text-[#4a2c14] hover:bg-[#fdf5e6]'
                  }`}
                >
                  <span className="block">{CHOICE_META[key].label}</span>
                </button>
              );
            })}
          </div>
          <label className="flex min-h-[44px] items-center">
            <span className="sr-only">Lý do dự đoán ngắn (tùy chọn)</span>
            <input
              type="text"
              value={draftReason}
              onChange={(e) => setDraftReason(e.target.value)}
              placeholder="Vì sao em chọn vậy? (ngắn gọn)"
              maxLength={120}
              className="min-h-[44px] w-full rounded-lg border border-[#d6c2a1] bg-white px-2.5 text-xs text-[#4a2c14] placeholder:text-[#8a6a4a]"
            />
          </label>
          <button
            type="button"
            disabled={draftChoice === null}
            onClick={() => {
              if (draftChoice === null) return;
              onLockPrediction({
                choice: draftChoice,
                reason: draftReason.trim(),
                lockedAtMs: Date.now(),
              });
            }}
            className="inline-flex min-h-[44px] min-w-[44px] w-full cursor-pointer items-center justify-center gap-1.5 break-words rounded-lg bg-[#0f766e] px-3 py-2 text-center text-xs font-bold text-white hover:bg-[#0b5d56] disabled:cursor-not-allowed disabled:bg-[#9db8b3]"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {draftChoice === null ? 'Chọn một dự đoán để khóa' : 'Khóa dự đoán rồi xem kết quả'}
          </button>
          <p className="text-xs text-[#6b4423]">
            Khóa xong không đổi được trong lượt này, và tham số kịch bản (hướng, độ lệch GPS giả lập, đồng ý gia đình) đóng băng tới khi chốt kết quả hoặc lượt mới. Hãy đặt tham số trước khi khóa.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="rounded-lg bg-white px-2.5 py-2 leading-snug">
            Đã khóa: <strong>{CHOICE_META[prediction.choice].label}</strong>
            {prediction.reason ? ` — “${prediction.reason}”` : ''}
          </p>

          {!snapshot ? (
            <div className="space-y-2">
              <p className="text-xs text-[#6b4423]" role="status">
                Tham số kịch bản đang đóng băng theo dự đoán đã khóa. Chạy mô phỏng, quan sát, rồi chốt kết quả tại thời điểm em chọn — chốt được ở mọi kết quả, kể cả khi không sinh thẻ.
              </p>
              <button
                type="button"
                disabled={!canFreeze}
                onClick={handleFreezeOutcome}
                className="inline-flex min-h-[44px] min-w-[44px] w-full cursor-pointer items-center justify-center gap-1.5 break-words rounded-lg bg-[#9a3412] px-3 py-2 text-center text-xs font-bold text-white hover:bg-[#7c2d12] disabled:cursor-not-allowed disabled:bg-[#c4a58f]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {canFreeze
                  ? 'Chốt kết quả tại thời điểm này'
                  : 'Chạy mô phỏng trước khi chốt kết quả'}
              </button>
            </div>
          ) : (
            <div
              data-testid="prediction-outcome"
              role="status"
              className={`rounded-lg border p-2.5 leading-snug ${
                snapshot.matched
                  ? 'border-[#0f766e] bg-[#ecfdf5] text-[#064e3b]'
                  : 'border-[#b45309] bg-[#fffbeb] text-[#451a03]'
              }`}
            >
              <p className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {snapshot.matched ? 'Khớp với kết quả bộ luật!' : `Chưa khớp — thực tế: ${snapshot.actualLabel}`}
              </p>
              <p className="mt-1 text-xs">{snapshot.explanation}</p>
              <p className="mt-1 text-xs font-semibold">
                Kết quả đã chốt và đóng băng (mức {LEVEL_COPY[snapshot.level].shortLabel}, {snapshot.familyEventsCount} thẻ mô phỏng): thay đổi sau đây không làm đổi kết quả lượt này. Muốn thử tham số khác, bắt đầu lượt mới và khóa dự đoán mới trước khi chạy.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

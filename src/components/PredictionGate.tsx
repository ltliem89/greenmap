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
}

const CHOICE_META: Record<PredictionChoice, { label: string; hint: string }> = {
  family_card: {
    label: 'Có thẻ gia đình (mô phỏng)',
    hint: 'Khi vào 1–2 km hướng tới và đủ đồng ý hai phía',
  },
  no_card: {
    label: 'Không sinh thẻ gia đình',
    hint: 'Khi đi ngang/ra xa hoặc thiếu đồng ý hai phía',
  },
  gray_unknown: {
    label: 'Chưa đủ dữ liệu (màu xám)',
    hint: 'Khi GPS lệch khoảng lớn hoặc dữ liệu cũ',
  },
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

export function PredictionGate({
  alert,
  familyEventsCount,
  bothOptIn,
  prediction,
  onLockPrediction,
}: PredictionGateProps) {
  // Không chọn sẵn: học sinh phải tự chọn dự đoán rồi mới khóa được.
  const [draftChoice, setDraftChoice] = useState<PredictionChoice | null>(null);
  const [draftReason, setDraftReason] = useState('');

  const outcomeReady =
    prediction !== null &&
    (alert.level === 'UNKNOWN_GRAY' ||
      alert.level === 'STRONG' ||
      alert.level === 'DANGER_STOP' ||
      familyEventsCount > 0);

  const result = outcomeReady
    ? evaluatePrediction(prediction.choice, alert, familyEventsCount, bothOptIn)
    : null;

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
                  <span className="block text-xs font-normal opacity-80">{CHOICE_META[key].hint}</span>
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
            Khóa xong không đổi được trong lượt này. Kết quả đối chiếu chỉ hiện sau khi đã khóa và chạy mô phỏng.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="rounded-lg bg-white px-2.5 py-2 leading-snug">
            Đã khóa: <strong>{CHOICE_META[prediction.choice].label}</strong>
            {prediction.reason ? ` — “${prediction.reason}”` : ''}
          </p>

          {!result ? (
            <p className="text-xs text-[#6b4423]">
              Hãy bấm chạy mô phỏng hoặc đổi hướng / GPS lệch khoảng. Kết quả đối chiếu do bộ luật tính toán sẽ mở khi có đủ tín hiệu.
            </p>
          ) : (
            <div
              data-testid="prediction-outcome"
              className={`rounded-lg border p-2.5 leading-snug ${
                result.matched
                  ? 'border-[#0f766e] bg-[#ecfdf5] text-[#064e3b]'
                  : 'border-[#b45309] bg-[#fffbeb] text-[#451a03]'
              }`}
            >
              <p className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {result.matched ? 'Khớp với kết quả bộ luật!' : `Chưa khớp — thực tế: ${result.actualLabel}`}
              </p>
              <p className="mt-1 text-xs">{result.explanation}</p>
              <p className="mt-1 text-xs font-semibold">
                Muốn làm lượt mới: chuyển sang tỉnh khác để bắt đầu lại từ đầu, khóa dự đoán mới trước khi chạy mô phỏng. Dự đoán lượt này không đổi được nữa.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

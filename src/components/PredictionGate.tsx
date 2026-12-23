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
    hint: 'Khi sai số GPS lớn hoặc dữ liệu cũ',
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
  onResetPrediction,
}: PredictionGateProps) {
  const [draftChoice, setDraftChoice] = useState<PredictionChoice>('family_card');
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
          <button
            type="button"
            onClick={onResetPrediction}
            className="min-h-[32px] cursor-pointer text-[11px] font-semibold text-[#6b4423] underline hover:text-[#4a2c14]"
          >
            Đổi dự đoán
          </button>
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
                  className={`min-h-[44px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                    selected
                      ? 'border-[#0f766e] bg-[#e6f4f1] font-bold text-[#0f3d38]'
                      : 'border-[#dfcfb2] bg-white text-[#4a2c14] hover:bg-[#fdf5e6]'
                  }`}
                >
                  <span className="block">{CHOICE_META[key].label}</span>
                  <span className="block text-[11px] font-normal opacity-80">{CHOICE_META[key].hint}</span>
                </button>
              );
            })}
          </div>
          <label className="block">
            <span className="sr-only">Lý do dự đoán ngắn (tùy chọn)</span>
            <input
              type="text"
              value={draftReason}
              onChange={(e) => setDraftReason(e.target.value)}
              placeholder="Vì sao em chọn vậy? (ngắn gọn)"
              maxLength={120}
              className="min-h-[40px] w-full rounded-lg border border-[#d6c2a1] bg-white px-2.5 text-xs text-[#4a2c14] placeholder:text-[#8a6a4a]"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              onLockPrediction({
                choice: draftChoice,
                reason: draftReason.trim(),
                lockedAtMs: Date.now(),
              })
            }
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0f766e] px-3 text-xs font-bold text-white hover:bg-[#0b5d56]"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Khóa dự đoán rồi xem kết quả
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="rounded-lg bg-white px-2.5 py-2 leading-snug">
            Đã khóa: <strong>{CHOICE_META[prediction.choice].label}</strong>
            {prediction.reason ? ` — “${prediction.reason}”` : ''}
          </p>

          {!result ? (
            <p className="text-[11px] text-[#6b4423]">
              Hãy bấm chạy mô phỏng hoặc đổi hướng / sai số GPS. Kết quả đối chiếu do bộ luật tính toán sẽ mở khi có đủ tín hiệu.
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
              <p className="mt-1 text-[11px]">{result.explanation}</p>
              <p className="mt-1 text-[11px] font-semibold">
                Gợi ý lượt 2: thử đổi hướng đi (ngang/ra xa) hoặc chuyển sang tỉnh khác để kiểm chứng lại.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

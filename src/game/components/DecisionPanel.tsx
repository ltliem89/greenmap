import { useId } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { DecisionValue } from '../gameTypes';
import type { StageView } from '../engine';
import './game.css';

/**
 * Panel quyết định theo mechanic.mode của bài, nhận mechanic từ
 * selectStageView (KHÔNG đọc lesson.mechanic gốc): choices/placements đã
 * được xáo theo seed lượt chơi và không chứa quality/consequence/ideal*
 * (chống lộ đáp án + lộ thứ tự P0-01 trước khi xác nhận).
 * - Trạng thái đã chọn: viền dày + dấu ✓, không chỉ dựa vào màu.
 * - decision mặc định (sliders/allocations initial) do GameShell truyền vào;
 *   panel chỉ hiển thị đúng giá trị được truyền và báo thay đổi qua onChange.
 */

export interface DecisionPanelProps {
  mechanic: StageView['mechanic'];
  decision: DecisionValue;
  onChange: (decision: DecisionValue) => void;
}

function formatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100).replace('.', ',');
}

export function DecisionPanel({ mechanic, decision, onChange }: DecisionPanelProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (mechanic.mode === 'choice') {
    const choices = mechanic.choices ?? [];
    return (
      <div className="gm-game-root gm-game-decision">
        <div
          className="gm-game-option-grid"
          role="radiogroup"
          aria-label="Các lựa chọn quyết định"
        >
          {choices.map((choice) => {
            const selected = decision.choiceId === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${choice.label}${selected ? ' (đã chọn)' : ''}`}
                className={`gm-game-option${selected ? ' gm-game-option-selected' : ''}`}
                onClick={() => onChange({ ...decision, choiceId: choice.id })}
              >
                {choice.icon ? (
                  <span className="gm-game-option-icon" aria-hidden="true">
                    {choice.icon}
                  </span>
                ) : null}
                <span className="gm-game-option-body">
                  <span className="gm-game-option-label">{choice.label}</span>
                  {choice.detail ? (
                    <span className="gm-game-option-detail">{choice.detail}</span>
                  ) : null}
                </span>
                <span className="gm-game-option-check" aria-hidden="true">
                  ✓
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (mechanic.mode === 'sliders') {
    const sliders = mechanic.sliders ?? [];
    const values = decision.sliders ?? {};
    return (
      <div className="gm-game-root gm-game-decision">
        <p className="gm-game-decision-note">
          Kéo thanh để chỉnh. Các con số là mức mô phỏng học tập, không phải số đo thật.
        </p>
        {sliders.map((slider) => {
          const raw = values[slider.id];
          const value =
            typeof raw === 'number' && Number.isFinite(raw) ? raw : (slider.initial ?? slider.min);
          const inputId = `gm-game-slider-${uid}-${slider.id}`;
          return (
            <div key={slider.id} className="gm-game-slider-row">
              <div className="gm-game-slider-head">
                <label className="gm-game-slider-label" htmlFor={inputId}>
                  {slider.icon ? <span aria-hidden="true">{slider.icon}</span> : null}
                  <span>{slider.label}</span>
                </label>
                <output className="gm-game-slider-value" htmlFor={inputId}>
                  {formatNumber(value)}
                  {slider.unit ? ` ${slider.unit}` : ''}
                </output>
              </div>
              <input
                id={inputId}
                className="gm-game-slider-input"
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step ?? 1}
                value={value}
                aria-label={`${slider.label}: ${formatNumber(value)}${slider.unit ? ` ${slider.unit}` : ''} (mức mô phỏng)`}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (!Number.isFinite(next)) return;
                  onChange({
                    ...decision,
                    sliders: { ...values, [slider.id]: next },
                  });
                }}
              />
              <div className="gm-game-slider-ends" aria-hidden="true">
                <span>{slider.lowLabel}</span>
                <span>{slider.highLabel}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (mechanic.mode === 'allocation') {
    const groups = mechanic.allocations ?? [];
    const values = decision.allocations ?? {};
    const budget = mechanic.budget ?? 0;
    const valueOf = (id: string, initial: number | null): number => {
      const raw = values[id];
      return typeof raw === 'number' && Number.isFinite(raw) ? raw : (initial ?? 0);
    };
    const used = groups.reduce((sum, g) => sum + valueOf(g.id, g.initial), 0);
    const remaining = budget - used;
    const fillPct = budget > 0 ? Math.min(100, Math.max(0, (used / budget) * 100)) : 0;

    const setGroup = (id: string, next: number) => {
      onChange({ ...decision, allocations: { ...values, [id]: next } });
    };

    return (
      <div className="gm-game-root gm-game-decision">
        <div className="gm-game-budget" role="status" aria-live="polite">
          Đã dùng {formatNumber(used)}/{formatNumber(budget)} — còn lại{' '}
          {formatNumber(Math.max(0, remaining))} để phân bổ (mức mô phỏng).
          <div className="gm-game-budget-bar" aria-hidden="true">
            <div className="gm-game-budget-fill" style={{ width: `${fillPct}%` }} />
          </div>
        </div>
        {groups.map((group) => {
          const value = valueOf(group.id, group.initial);
          const groupMin = group.min ?? 0;
          const groupMax = group.max ?? budget;
          const canDecrease = value > groupMin;
          const canIncrease = value < groupMax && remaining > 0;
          return (
            <div key={group.id} className="gm-game-alloc-row">
              <span className="gm-game-alloc-label">
                {group.icon ? <span aria-hidden="true">{group.icon}</span> : null}
                <span>{group.label}</span>
              </span>
              <span className="gm-game-stepper">
                <button
                  type="button"
                  className="gm-game-stepper-btn"
                  aria-label={`Giảm ${group.label} (hiện ${formatNumber(value)})`}
                  disabled={!canDecrease}
                  onClick={() => setGroup(group.id, Math.max(groupMin, value - 1))}
                >
                  <Minus aria-hidden="true" />
                </button>
                <output
                  className="gm-game-stepper-value"
                  aria-label={`${group.label}: ${formatNumber(value)}`}
                >
                  {formatNumber(value)}
                </output>
                <button
                  type="button"
                  className="gm-game-stepper-btn"
                  aria-label={`Tăng ${group.label} (hiện ${formatNumber(value)})`}
                  disabled={!canIncrease}
                  onClick={() =>
                    setGroup(group.id, Math.min(groupMax, value + 1))
                  }
                >
                  <Plus aria-hidden="true" />
                </button>
              </span>
            </div>
          );
        })}
        {remaining <= 0 ? (
          <p className="gm-game-hint">
            Đã dùng hết phần được phân bổ. Muốn tăng một nhóm, hãy giảm nhóm khác trước.
          </p>
        ) : null}
      </div>
    );
  }

  // placement
  const placements = mechanic.placements ?? [];
  const maxPlacements = Math.min(
    mechanic.maxPlacements ?? placements.length,
    placements.length,
  );
  const selectedIds = decision.placementIds ?? [];
  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange({
        ...decision,
        placementIds: selectedIds.filter((item) => item !== id),
      });
    } else if (selectedIds.length < maxPlacements) {
      onChange({ ...decision, placementIds: [...selectedIds, id] });
    }
  };

  return (
    <div className="gm-game-root gm-game-decision">
      <p className="gm-game-decision-note" role="status" aria-live="polite">
        Đã chọn {selectedIds.length}/{maxPlacements} vị trí. Chạm để chọn, chạm lại để bỏ
        chọn.
      </p>
      <div className="gm-game-placement-grid">
        {placements.map((placement) => {
          const selected = selectedIds.includes(placement.id);
          const full = !selected && selectedIds.length >= maxPlacements;
          return (
            <button
              key={placement.id}
              type="button"
              aria-pressed={selected}
              aria-label={`${placement.label}${selected ? ' (đã chọn)' : ''}`}
              disabled={full}
              className={`gm-game-placement${selected ? ' gm-game-placement-selected' : ''}`}
              onClick={() => toggle(placement.id)}
            >
              {selected ? (
                <span className="gm-game-placement-check" aria-hidden="true">
                  ✓
                </span>
              ) : null}
              {placement.icon ? (
                <span className="gm-game-placement-icon" aria-hidden="true">
                  {placement.icon}
                </span>
              ) : null}
              <span>{placement.label}</span>
            </button>
          );
        })}
      </div>
      {selectedIds.length >= maxPlacements && maxPlacements > 0 ? (
        <p className="gm-game-hint">
          Đã chọn đủ {maxPlacements} vị trí. Muốn đổi, hãy bỏ chọn một vị trí trước.
        </p>
      ) : null}
    </div>
  );
}

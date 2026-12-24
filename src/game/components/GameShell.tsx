import { useEffect, useReducer, useRef, useState } from 'react';
import { ArrowLeft, Award, Check, ChevronRight, Lock, RotateCcw } from 'lucide-react';
import type { DecisionValue, GameLesson, GameResult, GameStage } from '../gameTypes';
import { createGameState, reduceGame, selectStageView } from '../engine';
import type { GameAction, GameState } from '../engine';
import { SELF_CHECK_SCORE_LABEL } from '../scoreLabel';
import { SceneStage } from './SceneStage';
import { DecisionPanel } from './DecisionPanel';
import './game.css';

/**
 * Vỏ game 6 chặng: Quan sát → Dấu hiệu → Dự đoán (khóa) → Quyết định →
 * Hậu quả → Giải thích/hành động → Kết quả.
 * - Mọi dữ kiện theo chặng lấy từ selectStageView (chống lộ đáp án):
 *   hotspot không isSignal, dự đoán đã xáo không đáp án, điểm/sao/huy hiệu
 *   chỉ tồn tại ở result.
 * - Nhãn MÔ PHỎNG HỌC TẬP + CHƯA ĐO luôn thấy ở mọi chặng.
 * - onComplete gọi đúng 1 lần cho mỗi lượt chơi khi vào result.
 */

export interface GameShellProps {
  lesson: GameLesson;
  onExit: () => void;
  onComplete: (result: GameResult) => void;
}

interface OptionLike {
  id: string;
  label: string;
  icon?: string | null;
}

const STAGES: Array<{ id: Exclude<GameStage, 'result'>; label: string }> = [
  { id: 'observe', label: 'Quan sát' },
  { id: 'signs', label: 'Dấu hiệu' },
  { id: 'predict', label: 'Dự đoán' },
  { id: 'decide', label: 'Quyết định' },
  { id: 'consequence', label: 'Hậu quả' },
  { id: 'explain', label: 'Giải thích' },
];

const STAGE_CAPTIONS: Record<GameStage, string> = {
  observe: 'Quan sát cảnh mô phỏng',
  signs: 'Chạm vào những điểm em quan sát được trong cảnh',
  predict: 'Dự đoán điều sắp xảy ra trong mô phỏng',
  decide: 'Đưa ra quyết định của em',
  consequence: 'Hậu quả trong mô phỏng theo quyết định của em',
  explain: 'Giải thích nguyên nhân và hành động giảm rủi ro',
  result: 'Kết quả lượt chơi mô phỏng',
};

function newSeed(): number {
  return Math.floor(Math.random() * 1_000_000_000) + 1;
}

function initialDecision(lesson: GameLesson): DecisionValue {
  const mechanic = lesson.mechanic;
  const decision: DecisionValue = {};
  if (mechanic.sliders && mechanic.sliders.length > 0) {
    decision.sliders = Object.fromEntries(
      mechanic.sliders.map((slider) => [slider.id, slider.initial]),
    );
  }
  if (mechanic.allocations && mechanic.allocations.length > 0) {
    decision.allocations = Object.fromEntries(
      mechanic.allocations.map((group) => [group.id, group.initial]),
    );
  }
  if (mechanic.mode === 'placement') {
    decision.placementIds = [];
  }
  return decision;
}

function starsFromScore(score: number): number {
  if (score >= 85) return 3;
  if (score >= 65) return 2;
  if (score >= 45) return 1;
  return 0;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// Điểm cần sửa theo thành phần yếu nhất (0.3.2): hiện ở result khi chưa
// đạt chuẩn "Điều em đã học", thay cho tuyên bố học được vô điều kiện.
const WEAKEST_GUIDANCE: Record<string, string> = {
  decision:
    'Quyết định của em chưa giảm được rủi ro trong mô phỏng. Hãy đọc lại hậu quả và giải thích, rồi chơi lại và chọn cách giảm rủi ro hơn trước khi xác nhận.',
  action:
    'Nhiệm vụ hành động chưa đúng ngay lần chọn đầu. Hãy nhớ hành động giảm rủi ro cần làm cùng người lớn, rồi chơi lại và chọn đúng ngay từ đầu.',
  prediction:
    'Dự đoán em đã khóa chưa khớp với diễn biến trong mô phỏng. Hãy quan sát kỹ dấu hiệu thật trong cảnh, rồi chơi lại và dự đoán lại.',
  signs:
    'Em chưa ghi nhận đủ dấu hiệu thật (hoặc chạm nhiều điểm nhiễu). Hãy chạm đúng các dấu hiệu đáng chú ý trong cảnh, rồi chơi lại.',
};

export function GameShell({ lesson, onExit, onComplete }: GameShellProps) {
  const [initialSeed] = useState(newSeed);
  const [state, dispatch] = useReducer(
    (current: GameState, action: GameAction): GameState => {
      // Đổi bài mà parent không remount: engine chặn mọi action khi
      // state.lessonId khác lesson.id (kể cả RESTART) nên tự tạo state mới.
      if (current.lessonId !== lesson.id) {
        return createGameState(
          lesson,
          action.type === 'RESTART' && typeof action.seed === 'number'
            ? action.seed
            : newSeed(),
        );
      }
      return reduceGame(lesson, current, action);
    },
    lesson,
    (initialLesson: GameLesson) => createGameState(initialLesson, initialSeed),
  );

  const [decision, setDecision] = useState<DecisionValue>(() => initialDecision(lesson));

  const completedRef = useRef(false);
  const decisionSentRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const firstStageRef = useRef(true);

  // Đổi bài (parent không remount) thì bắt đầu lượt mới sạch.
  const [renderedLessonId, setRenderedLessonId] = useState(lesson.id);
  if (renderedLessonId !== lesson.id) {
    setRenderedLessonId(lesson.id);
    setDecision(initialDecision(lesson));
    completedRef.current = false;
    decisionSentRef.current = false;
    dispatch({ type: 'RESTART', seed: newSeed() });
  }

  const view = selectStageView(lesson, state);
  const stage = view.stage;
  const stageIndex =
    stage === 'result' ? STAGES.length : STAGES.findIndex((item) => item.id === stage);

  const tappedHotspots = view.hotspots.filter((hotspot) => hotspot.tapped);
  const tappedCount = view.tappedCount;
  const requiredTapCount = view.requiredTapCount;
  const remainingTaps = Math.max(0, requiredTapCount - tappedCount);
  const selectedPredictionId = view.predict.selectedId;
  const selectedActionId = view.action?.selectedId ?? null;
  const outcome = view.outcome;
  const explain = view.explain;

  const score = Math.round(view.score ?? 0);
  const stars =
    view.stars !== null && view.stars !== undefined
      ? Math.min(3, Math.max(0, Math.round(view.stars)))
      : starsFromScore(score);
  const badgeTitle = view.badgeTitle;
  // Cổng kết quả theo hành vi (chỉ có ở result): quyết định "Điều em đã
  // học" có được khẳng định hay phải hiện "Cần chơi lại" + điểm cần sửa.
  const resultGate = view.result;
  const learnedReady = resultGate ? resultGate.learnedReady : stars >= 2;
  const weakestGuidance = resultGate
    ? (WEAKEST_GUIDANCE[resultGate.weakestComponent] ?? WEAKEST_GUIDANCE.decision)
    : WEAKEST_GUIDANCE.decision;
  const actionLocked = Boolean(view.action?.locked);

  const intensity =
    stage === 'observe'
      ? 0.4
      : stage === 'signs'
        ? 0.5
        : stage === 'predict' || stage === 'decide'
          ? 0.55
          : outcome
            ? clamp01(outcome.sceneLevel)
            : stage === 'consequence'
              ? 0.7
              : 0.55;

  // Đưa decision mặc định (sliders/allocations initial) vào engine
  // ngay khi vào chặng quyết định, để xác nhận luôn có dữ kiện đúng.
  useEffect(() => {
    if (stage === 'decide' && !decisionSentRef.current) {
      decisionSentRef.current = true;
      dispatch({ type: 'SET_DECISION', decision });
    }
    // decision tại thời điểm vào chặng là bản mặc định; thay đổi sau đó
    // đã được gửi qua handleDecisionChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Đưa focus tới tiêu đề chặng mới (trừ lần mở đầu) cho bàn phím/đọc màn hình.
  useEffect(() => {
    if (firstStageRef.current) {
      firstStageRef.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stage]);

  // Báo hoàn thành đúng 1 lần cho mỗi lượt chơi.
  useEffect(() => {
    if (stage !== 'result' || completedRef.current) return;
    completedRef.current = true;
    onComplete({
      lessonId: lesson.id,
      score,
      stars,
      badgeTitle,
    });
  }, [stage, score, stars, badgeTitle, lesson.id, onComplete]);

  const handleDecisionChange = (next: DecisionValue) => {
    setDecision(next);
    decisionSentRef.current = true;
    dispatch({ type: 'SET_DECISION', decision: next });
  };

  const handleConfirmDecision = () => {
    dispatch({ type: 'SET_DECISION', decision });
    dispatch({ type: 'CONFIRM_DECISION' });
  };

  const handleRestart = () => {
    setDecision(initialDecision(lesson));
    completedRef.current = false;
    decisionSentRef.current = false;
    dispatch({ type: 'RESTART', seed: newSeed() });
  };

  const mechanicView = view.mechanic;
  const placementRequired =
    mechanicView.mode === 'placement'
      ? Math.min(mechanicView.maxPlacements ?? 0, mechanicView.placements.length)
      : 0;
  const placementSelected = decision.placementIds?.length ?? 0;
  const decisionReady =
    mechanicView.mode === 'choice'
      ? Boolean(decision.choiceId)
      : mechanicView.mode === 'placement'
        ? placementSelected >= placementRequired
        : true;
  const decisionHint =
    mechanicView.mode === 'choice' && !decision.choiceId
      ? 'Hãy chọn một cách làm trước khi xác nhận.'
      : mechanicView.mode === 'placement' && placementSelected < placementRequired
        ? `Chọn đủ ${placementRequired} vị trí (đã chọn ${placementSelected}/${placementRequired}) rồi mới xác nhận.`
        : null;

  // outcome.detail là toàn văn hậu quả (gồm cả câu headline) — bỏ phần trùng.
  const outcomeDetail =
    outcome && outcome.headline && outcome.detail.startsWith(outcome.headline)
      ? outcome.detail.slice(outcome.headline.length).trim()
      : (outcome?.detail ?? '');
  const tappedIds = new Set(tappedHotspots.map((hotspot) => hotspot.id));
  const signalHotspots = (explain?.hotspots ?? []).filter((hotspot) => hotspot.isSignal);

  const renderOptions = (
    options: OptionLike[],
    selectedId: string | null,
    onSelect: (id: string) => void,
    groupLabel: string,
    opts?: {
      /** Khóa toàn bộ lựa chọn (hành động đã chọn lần đầu, 0.3.2). */
      disabled?: boolean;
      /** Đúng/sai của lựa chọn đã khóa; chỉ hiện sau khi khóa. */
      verdict?: 'correct' | 'wrong' | null;
    },
  ) => (
    <div className="gm-game-option-grid" role="radiogroup" aria-label={groupLabel}>
      {options.map((option) => {
        const selected = selectedId === option.id;
        const verdict = selected ? (opts?.verdict ?? null) : null;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={Boolean(opts?.disabled)}
            aria-label={`${option.label}${
              selected
                ? verdict === 'correct'
                  ? ' (đã chọn, đúng, đã khóa)'
                  : verdict === 'wrong'
                    ? ' (đã chọn, chưa đúng, đã khóa)'
                    : ' (đã chọn)'
                : opts?.disabled
                  ? ' (đã khóa)'
                  : ''
            }`}
            className={`gm-game-option${selected ? ' gm-game-option-selected' : ''}`}
            style={opts?.disabled ? { cursor: 'not-allowed' } : undefined}
            onClick={() => onSelect(option.id)}
          >
            {option.icon ? (
              <span className="gm-game-option-icon" aria-hidden="true">
                {option.icon}
              </span>
            ) : null}
            <span className="gm-game-option-body">
              <span className="gm-game-option-label">{option.label}</span>
              {verdict ? (
                <span className="gm-game-option-detail">
                  {verdict === 'correct'
                    ? '✓ Đúng — lựa chọn đã khóa'
                    : '✗ Chưa đúng — lựa chọn đã khóa'}
                </span>
              ) : null}
            </span>
            <span className="gm-game-option-check" aria-hidden="true">
              {verdict === 'wrong' ? '✗' : '✓'}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <main className="gm-game-root gm-game-shell">
      <div className="gm-game-shell-topbar">
        <button
          type="button"
          className="gm-game-btn gm-game-btn-quiet"
          onClick={onExit}
          aria-label="Thoát game, về danh sách bài học"
        >
          <ArrowLeft className="gm-game-btn-icon" aria-hidden="true" />
          Về danh sách bài
        </button>
        <div className="gm-game-sim-labels">
          <span className="gm-game-sim-badge">MÔ PHỎNG HỌC TẬP</span>
          <span className="gm-game-sim-note">Hiệu quả học tập CHƯA ĐO</span>
        </div>
      </div>

      <div className="gm-game-shell-heading">
        <p className="gm-game-shell-lesson">
          {lesson.provinceName} · {lesson.lessonTitle}
        </p>
        <h1 className="gm-game-shell-title">{lesson.title}</h1>
      </div>

      <ol className="gm-game-stage-strip" aria-label="Tiến trình 6 chặng của bài">
        {STAGES.map((item, index) => {
          const isCurrent = stage !== 'result' && index === stageIndex;
          const isDone = index < stageIndex;
          return (
            <li
              key={item.id}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Chặng ${index + 1}: ${item.label}${isCurrent ? ' (đang ở chặng này)' : isDone ? ' (đã qua)' : ''}`}
              className={`gm-game-stage-item${isCurrent ? ' gm-game-stage-item-current' : isDone ? ' gm-game-stage-item-done' : ''}`}
            >
              <span className="gm-game-stage-num" aria-hidden="true">
                {isDone ? <Check aria-hidden="true" /> : index + 1}
              </span>
              <span aria-hidden="true">{item.label}</span>
            </li>
          );
        })}
      </ol>

      <div className="gm-game-scene-wrap">
        <SceneStage
          hazard={lesson.hazard}
          provinceName={lesson.provinceName}
          intensity={intensity}
          mini={false}
          placements={
            mechanicView.mode === 'placement' &&
            (stage === 'decide' || stage === 'consequence' || stage === 'explain' || stage === 'result')
              ? mechanicView.placements.map((p) => ({
                  id: p.id,
                  x: p.x ?? 50,
                  y: p.y ?? 50,
                  label: p.label,
                  selected: (decision.placementIds ?? []).includes(p.id),
                }))
              : []
          }
          showPlacementMarkers={stage === 'decide'}
          hotspots={stage === 'signs' ? view.hotspots : []}
          onHotspot={
            stage === 'signs' ? (id: string) => dispatch({ type: 'TAP_HOTSPOT', id }) : undefined
          }
          caption={STAGE_CAPTIONS[stage]}
        />
      </div>

      {stage === 'observe' ? (
        <section className="gm-game-panel" aria-labelledby="gm-game-stage-title">
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Quan sát cảnh
          </h2>
          <p className="gm-game-panel-text">{view.intro}</p>
          <p className="gm-game-watchfor">{view.watchFor}</p>
          {lesson.learningObjectives.length > 0 ? (
            <>
              <h3 className="gm-game-section-title">Sau bài này, em sẽ:</h3>
              <ul className="gm-game-list">
                {lesson.learningObjectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </>
          ) : null}
          <div className="gm-game-actions">
            <button
              type="button"
              className="gm-game-btn"
              onClick={() => dispatch({ type: 'NEXT' })}
            >
              Bắt đầu tìm dấu hiệu
              <ChevronRight className="gm-game-btn-icon" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {stage === 'signs' ? (
        <section className="gm-game-panel" aria-labelledby="gm-game-stage-title">
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Tìm dấu hiệu trong cảnh
          </h2>
          <p className="gm-game-watchfor">{view.watchFor}</p>
          <p className="gm-game-counter" role="status" aria-live="polite">
            Đã ghi nhận {tappedCount} điểm — chạm các điểm em cho là dấu hiệu
          </p>
          {tappedHotspots.some((hotspot) => hotspot.label) ? (
            <ul className="gm-game-list" aria-label="Các điểm đã ghi nhận">
              {tappedHotspots
                .filter((hotspot) => hotspot.label)
                .map((hotspot) => (
                  <li key={hotspot.id}>Đã ghi nhận: {hotspot.label}</li>
                ))}
            </ul>
          ) : (
            <p className="gm-game-panel-text">
              Chạm vào những điểm trong cảnh mà em thấy đáng chú ý. Chưa cần đúng hay sai ở
              bước này — cứ ghi nhận điều em quan sát được.
            </p>
          )}
          <div className="gm-game-actions">
            <button
              type="button"
              className="gm-game-btn"
              disabled={remainingTaps > 0}
              onClick={() => dispatch({ type: 'NEXT' })}
              aria-label={
                remainingTaps > 0
                  ? `Tiếp tục sang dự đoán (cần chạm thêm ${remainingTaps} điểm nữa)`
                  : 'Tiếp tục sang dự đoán'
              }
            >
              Tiếp tục: Dự đoán
              <ChevronRight className="gm-game-btn-icon" aria-hidden="true" />
            </button>
          </div>
          {remainingTaps > 0 ? (
            <p className="gm-game-hint">
              Hãy chạm thêm {remainingTaps} điểm nữa trong cảnh để tiếp tục.
            </p>
          ) : null}
        </section>
      ) : null}

      {stage === 'predict' ? (
        <section className="gm-game-panel" aria-labelledby="gm-game-stage-title">
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Dự đoán của em
          </h2>
          <p className="gm-game-panel-text">{view.predict.prompt}</p>
          {renderOptions(
            view.predict.options,
            selectedPredictionId,
            (id) => dispatch({ type: 'SELECT_PREDICTION', id }),
            'Các lựa chọn dự đoán',
          )}
          <p className="gm-game-hint">
            Khi bấm “Khóa dự đoán”, em sẽ không sửa được dự đoán ở lượt chơi này nữa. Muốn
            thử dự đoán khác, em chơi lại lượt mới sau khi xem giải thích.
          </p>
          <div className="gm-game-actions">
            <button
              type="button"
              className="gm-game-btn"
              disabled={!selectedPredictionId}
              onClick={() => dispatch({ type: 'LOCK_PREDICTION' })}
              aria-label={
                selectedPredictionId
                  ? 'Khóa dự đoán đã chọn và sang phần quyết định'
                  : 'Khóa dự đoán (hãy chọn một dự đoán trước)'
              }
            >
              <Lock className="gm-game-btn-icon" aria-hidden="true" />
              Khóa dự đoán
            </button>
          </div>
          {!selectedPredictionId ? (
            <p className="gm-game-hint">Hãy chọn một dự đoán trước khi khóa.</p>
          ) : null}
        </section>
      ) : null}

      {stage === 'decide' ? (
        <section className="gm-game-panel" aria-labelledby="gm-game-stage-title">
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Quyết định của em
          </h2>
          <p className="gm-game-panel-text">{mechanicView.prompt}</p>
          {mechanicView.hint ? <p className="gm-game-watchfor">{mechanicView.hint}</p> : null}
          <DecisionPanel mechanic={mechanicView} decision={decision} onChange={handleDecisionChange} />
          <div className="gm-game-actions">
            <button
              type="button"
              className="gm-game-btn"
              disabled={!decisionReady}
              onClick={handleConfirmDecision}
              aria-label={
                decisionReady
                  ? 'Xác nhận quyết định và xem hậu quả trong mô phỏng'
                  : 'Xác nhận quyết định (chưa chọn đủ)'
              }
            >
              Xác nhận quyết định
              <ChevronRight className="gm-game-btn-icon" aria-hidden="true" />
            </button>
          </div>
          {decisionHint ? <p className="gm-game-hint">{decisionHint}</p> : null}
        </section>
      ) : null}

      {stage === 'consequence' ? (
        <section className="gm-game-panel" aria-labelledby="gm-game-stage-title">
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Hậu quả trong mô phỏng
          </h2>
          <p className="gm-game-outcome-headline">
            {outcome?.headline ?? 'Điều gì đã xảy ra sau quyết định của em?'}
          </p>
          {outcomeDetail ? <p className="gm-game-panel-text">{outcomeDetail}</p> : null}
          <p className="gm-game-hint">
            Đây là hậu quả trong mô phỏng học tập với các mức giả định của bài, không phải
            dự báo hay cảnh báo thật.
          </p>
          <div className="gm-game-actions">
            <button
              type="button"
              className="gm-game-btn"
              onClick={() => dispatch({ type: 'NEXT' })}
            >
              Xem giải thích
              <ChevronRight className="gm-game-btn-icon" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {stage === 'explain' && explain ? (
        <section className="gm-game-panel" aria-labelledby="gm-game-stage-title">
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Giải thích
          </h2>

          <p className="gm-game-watchfor">
            Dự đoán em đã khóa{' '}
            {explain.predictCorrect
              ? 'khớp với diễn biến trong mô phỏng.'
              : 'chưa khớp với diễn biến trong mô phỏng.'}{' '}
            {explain.predictWhy}
          </p>

          {signalHotspots.length > 0 ? (
            <>
              <h3 className="gm-game-section-title">Dấu hiệu thật trong cảnh</h3>
              <ul className="gm-game-list">
                {signalHotspots.map((hotspot) => (
                  <li key={hotspot.id}>
                    <strong>{hotspot.label}</strong>
                    {tappedIds.has(hotspot.id)
                      ? ' (em đã ghi nhận) — '
                      : ' (em chưa chạm tới) — '}
                    {hotspot.explain}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <div className="gm-game-causes">
            <div className="gm-game-cause-box">
              <h3 className="gm-game-cause-title">Nguyên nhân khách quan</h3>
              <ul className="gm-game-list">
                {explain.objectiveCauses.map((cause) => (
                  <li key={cause}>{cause}</li>
                ))}
              </ul>
            </div>
            <div className="gm-game-cause-box">
              <h3 className="gm-game-cause-title">Nguyên nhân chủ quan</h3>
              <ul className="gm-game-list">
                {explain.subjectiveCauses.map((cause) => (
                  <li key={cause}>{cause}</li>
                ))}
              </ul>
            </div>
          </div>

          <h3 className="gm-game-section-title">Giới hạn của mô phỏng</h3>
          <p className="gm-game-limit-box">{explain.simulationLimit}</p>

          {lesson.sources.length > 0 ? (
            <>
              <h3 className="gm-game-section-title">Nguồn tham khảo</h3>
              <div>
                {lesson.sources.map((source, index) => (
                  <p className="gm-game-source" key={`${source.claim}-${index}`}>
                    {source.claim} — {source.sourceOrg}
                    {source.publishedAt ? `, ${source.publishedAt}` : ''}
                    {source.note ? `. ${source.note}` : ''}
                    {!source.verified ? (
                      <span className="gm-game-unverified">CHƯA KIỂM CHỨNG</span>
                    ) : null}
                  </p>
                ))}
              </div>
            </>
          ) : null}

          <p className="gm-game-safety-box" style={{ marginTop: '1rem' }}>
            Nếu gặp dấu hiệu thật ngoài đời: rời khỏi vùng nguy hiểm theo hướng dẫn, báo
            ngay cho người lớn hoặc cơ quan chức năng và theo dõi thông tin từ nguồn chính
            thức. Game này không thay thế cảnh báo thật.
          </p>

          <h3 className="gm-game-section-title">Nhiệm vụ hành động</h3>
          <p className="gm-game-panel-text">{view.action?.prompt}</p>
          {!actionLocked ? (
            <p className="gm-game-hint">
              Em chỉ chọn một lần: lựa chọn đầu tiên được chấm và khóa ngay, sau đó mới
              hiện đúng/sai và giải thích. Hãy suy nghĩ kỹ trước khi chọn.
            </p>
          ) : null}
          {renderOptions(
            view.action?.options ?? [],
            selectedActionId,
            (id) => dispatch({ type: 'SELECT_ACTION', id }),
            'Các lựa chọn hành động',
            {
              disabled: actionLocked,
              verdict: actionLocked
                ? explain.actionCorrect
                  ? 'correct'
                  : 'wrong'
                : null,
            },
          )}
          {/* P1-3 vòng 3 + P0 0.3.2: hỏi trước, giải thích sau khi chọn;
              lựa chọn đầu tiên khóa ngay nên phản hồi không còn dùng để
              đổi đáp án lấy điểm. */}
          {selectedActionId && explain.actionWhy ? (
            <p className="gm-game-watchfor" role="status">
              {explain.actionCorrect
                ? 'Đúng — lựa chọn của em khớp với hành động giảm rủi ro trong mô phỏng và đã được khóa. '
                 : 'Chưa đúng — lựa chọn của em chưa phải hành động giảm rủi ro tốt nhất trong mô phỏng và đã được khóa. '}
              {explain.actionWhy}
            </p>
          ) : null}
          {selectedActionId && explain.safetyActions.length > 0 ? (
            <>
              <h3 className="gm-game-section-title">Hành động giảm rủi ro cần nhớ</h3>
              <ul className="gm-game-list">
                {explain.safetyActions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ul>
            </>
          ) : null}
          <div className="gm-game-actions">
            <button
              type="button"
              className="gm-game-btn"
              disabled={!selectedActionId}
              onClick={() => dispatch({ type: 'FINISH' })}
              aria-label={
                selectedActionId
                  ? 'Hoàn thành bài và xem kết quả'
                  : 'Hoàn thành bài (hãy chọn một hành động trước)'
              }
            >
              Hoàn thành
              <ChevronRight className="gm-game-btn-icon" aria-hidden="true" />
            </button>
          </div>
          {!selectedActionId ? (
            <p className="gm-game-hint">Hãy chọn một hành động để hoàn thành bài.</p>
          ) : null}
        </section>
      ) : null}

      {stage === 'result' ? (
        <section
          className="gm-game-panel gm-game-result"
          aria-labelledby="gm-game-stage-title"
        >
          <h2
            id="gm-game-stage-title"
            className="gm-game-panel-title"
            tabIndex={-1}
            ref={headingRef}
          >
            Kết quả lượt chơi
          </h2>
          <p
            className="gm-game-result-score"
            aria-label={`Điểm tự kiểm tra của em: ${score} trên 100, không phải điểm chính thức`}
          >
            <span aria-hidden="true">
              {score}
              <span className="gm-game-result-score-unit">/100 điểm</span>
            </span>
          </p>
          <p
            className="gm-game-result-stars"
            aria-label={`Em đạt ${stars} trên 3 sao tự luyện`}
          >
            <span aria-hidden="true">
              <span className="gm-game-stars-earned">{'★'.repeat(stars)}</span>
              <span className="gm-game-stars-empty">{'☆'.repeat(3 - stars)}</span>
            </span>
          </p>
          {badgeTitle ? (
            <p>
              <span className="gm-game-result-badge">
                <Award className="gm-game-btn-icon" aria-hidden="true" />
                Huy hiệu: {badgeTitle}
              </span>
            </p>
          ) : stars === 0 ? (
            <p className="gm-game-panel-text">
              Lượt này chưa nhận sao và huy hiệu. Xem điểm cần sửa nhất ở dưới rồi
              chơi lại nhé.
            </p>
          ) : (
            <p className="gm-game-panel-text">
              Chưa nhận huy hiệu của bài. Huy hiệu cần quyết định giảm rủi ro tốt, hành
              động đúng ngay lần chọn đầu, dự đoán đúng, ghi nhận ít nhất 2/3 dấu hiệu
              trong cảnh và chạm không quá 1 điểm không liên quan.
            </p>
          )}
          <p className="gm-game-score-label">{SELF_CHECK_SCORE_LABEL}</p>
          {/* 0.3.2 (làn A P0): chỉ khẳng định "Điều em đã học" khi đạt
              chuẩn (>= 2 sao, hoặc quyết định an toàn + hành động đúng
              lần đầu). Chưa đạt: nêu điểm cần sửa theo thành phần yếu
              nhất và gọi mục tiêu là mục tiêu, không tuyên bố đã học. */}
          {learnedReady ? (
            <div className="gm-game-result-learned">
              <strong>Điều em đã học:</strong>{' '}
              {lesson.learningObjectives[0] ?? lesson.lessonTitle}
              {explain?.actionWhy ? (
                <>
                  <br />
                  <strong>Về nhiệm vụ hành động:</strong> {explain.actionWhy}
                </>
              ) : null}
            </div>
          ) : (
            <div className="gm-game-result-learned">
              <strong>{stars === 0 ? 'Cần chơi lại:' : 'Điểm cần sửa:'}</strong>{' '}
              {weakestGuidance}
              <br />
              <strong>Mục tiêu của bài là:</strong>{' '}
              {lesson.learningObjectives[0] ?? lesson.lessonTitle}
            </div>
          )}
          <p className="gm-game-hint">
            Kết quả tự ghi trên máy này cho lượt chơi mô phỏng; hiệu quả học tập CHƯA ĐO.
          </p>
          <div className="gm-game-actions">
            <button type="button" className="gm-game-btn" onClick={handleRestart}>
              <RotateCcw className="gm-game-btn-icon" aria-hidden="true" />
              Chơi lại
            </button>
            <button
              type="button"
              className="gm-game-btn gm-game-btn-secondary"
              onClick={onExit}
            >
              <ArrowLeft className="gm-game-btn-icon" aria-hidden="true" />
              Về danh sách bài
            </button>
          </div>
        </section>
      ) : null}
    </main>
  );
}

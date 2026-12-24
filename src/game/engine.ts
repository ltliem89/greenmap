import type {
  DecisionValue,
  GameLesson,
  GameStage,
  Outcome,
} from './gameTypes';
import { evaluateMechanic } from './mechanics';

// Máy trạng thái cứng 6 chặng:
// observe -> signs -> predict -> decide -> consequence -> explain -> result
// Không nhảy chặng; dự đoán đã khóa, quyết định đã xác nhận và hành động
// đã chọn lần đầu đều bất biến (0.3.2: hành động chấm lần chọn đầu, khóa
// ngay khi chọn rồi mới mở phản hồi — không đổi đáp án sau giải thích).
// Action không hợp lệ -> trả state cũ nguyên vẹn (không throw).
//
// Cách chuyển predict -> decide đã chọn: LOCK_PREDICTION khóa dự đoán VÀ
// chuyển thẳng sang 'decide' trong cùng một action (NEXT ở 'predict' là no-op).

export interface GameState {
  lessonId: string;
  stage: GameStage;
  seed: number;
  tappedHotspotIds: string[];
  predictionId: string | null;
  predictionLocked: boolean;
  decision: DecisionValue;
  decisionConfirmed: boolean;
  outcome: Outcome | null;
  actionId: string | null;
  /** true ngay sau lần chọn hành động đầu tiên; từ đó SELECT_ACTION là no-op. */
  actionLocked: boolean;
  score: number | null;
  stars: number | null;
}

export type GameAction =
  | { type: 'TAP_HOTSPOT'; id: string }
  | { type: 'NEXT' }
  | { type: 'SELECT_PREDICTION'; id: string }
  | { type: 'LOCK_PREDICTION' }
  | { type: 'SET_DECISION'; decision: DecisionValue }
  | { type: 'CONFIRM_DECISION' }
  | { type: 'SELECT_ACTION'; id: string }
  | { type: 'FINISH' }
  | { type: 'RESTART'; seed?: number };

export function createGameState(lesson: GameLesson, seed = 1): GameState {
  return {
    lessonId: lesson.id,
    stage: 'observe',
    seed: Number.isFinite(seed) ? seed : 1,
    tappedHotspotIds: [],
    predictionId: null,
    predictionLocked: false,
    decision: {},
    decisionConfirmed: false,
    outcome: null,
    actionId: null,
    actionLocked: false,
    score: null,
    stars: null,
  };
}

export function starsForScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  if (score >= 85) return 3;
  if (score >= 65) return 2;
  if (score >= 45) return 1;
  return 0;
}

/**
 * Điểm 100 = dấu hiệu 20 + dự đoán 20 + quyết định 40 + hành động 20.
 * Dấu hiệu (P1-2 vòng 3): mỗi signal đúng +20/(tổng signal của bài), mỗi
 * điểm nhiễu -4, sàn 0, trần 20. Bài 3 signal: mỗi signal +20/3, chạm
 * đúng 3 signal không nhiễu = 20; chạm hết 6 điểm = 20-12 = 8 (≤10,
 * trước đây phạt tối đa 4 nên chạm hết chắc chắn 17/20). Bài chỉ có 2
 * signal thật (ct-xam-nhap-man: dòng chảy ngược không chứng minh mặn nên
 * là điểm nhiễu) vẫn đạt trần 20 khi chạm đúng cả 2, không bị hụt điểm
 * vì dữ liệu ít signal hơn.
 * Trần tổng theo quality quyết định (P1-1 vòng 3): quality <0,3 -> tổng tối
 * đa 59; quality <0,45 -> tối đa 64 (tối đa 1 sao, không huy hiệu). Quyết
 * định xấu không còn được 2 sao + huy hiệu nhờ phần còn lại hoàn hảo
 * (trước đây trần thực tế 60-80). Quality >=0,45 không bị trần.
 * Chỉ nên gọi khi FINISH; trước đó kết quả không được hiện ra UI
 * (selectStageView trả score: null cho tới stage 'result').
 */
interface ScoreBreakdown {
  signs: number;
  prediction: number;
  decision: number;
  action: number;
  quality: number;
  signalTapped: number;
  noiseTapped: number;
  predictionCorrect: boolean;
  /** Hành động đúng ở lần chọn đầu (actionId chỉ ghi được một lần rồi khóa). */
  actionCorrect: boolean;
  total: number;
}

function scoreBreakdown(lesson: GameLesson, state: GameState): ScoreBreakdown {
  const hotspots = Array.isArray(lesson.hotspots) ? lesson.hotspots : [];
  const tapped = new Set(state.tappedHotspotIds);
  let signalTapped = 0;
  let noiseTapped = 0;
  let signalTotal = 0;
  for (const h of hotspots) {
    if (!h) continue;
    if (h.isSignal) signalTotal += 1;
    if (!tapped.has(h.id)) continue;
    if (h.isSignal) signalTapped += 1;
    else noiseTapped += 1;
  }
  const signs =
    signalTotal > 0
      ? Math.max(
          0,
          Math.min(20, (20 / signalTotal) * Math.min(signalTapped, signalTotal) - 4 * noiseTapped)
        )
      : 0;
  const predictionCorrect = Boolean(
    state.predictionLocked && state.predictionId === lesson.predict?.correctOptionId
  );
  const prediction = predictionCorrect ? 20 : 0;
  const quality =
    state.outcome && Number.isFinite(state.outcome.quality)
      ? Math.min(1, Math.max(0, state.outcome.quality))
      : 0;
  const decision = 40 * quality;
  const actionCorrect = state.actionId === lesson.actionMission?.correctOptionId;
  const action = actionCorrect ? 20 : 0;
  const cap = quality < 0.3 ? 59 : quality < 0.45 ? 64 : 100;
  const total = Math.round(
    Math.min(cap, Math.max(0, signs + prediction + decision + action))
  );
  return {
    signs,
    prediction,
    decision,
    action,
    quality,
    signalTapped,
    noiseTapped,
    predictionCorrect,
    actionCorrect,
    total,
  };
}

export function computeScore(lesson: GameLesson, state: GameState): number {
  return scoreBreakdown(lesson, state).total;
}

// --- Cổng sao/huy hiệu theo hành vi (0.3.2, làn D + A) ---------------------
// Sao không còn chỉ theo tổng điểm (điểm bù từng cho quyết định "mid"/chia
// đều/kéo giữa nhận huy hiệu và quyết định nguy hiểm nhận 1 sao):
// - quality quyết định < 0,45 (gồm phương án nguy hiểm nhất của mọi mode,
//   vd choice quality 0,15) -> 0 sao, không huy hiệu, dù phần còn lại
//   hoàn hảo. Điểm tổng vẫn giữ trần 59/64 để phản ánh các phần khác.
// - Huy hiệu (và từ 2 sao trở lên) cần đồng thời: quality >= 0,75, hành
//   động đúng ngay lần chọn đầu, ghi nhận >= 2/3 dấu hiệu thật và chạm
//   <= 1 điểm nhiễu, cộng tổng điểm >= 65. Chưa qua cổng này thì tối đa
//   1 sao — chạm hết 6 hotspot (3 nhiễu) vì thế không thể 3 sao, quyết
//   định mid/chia đều/kéo giữa (quality < 0,75, kiểm chứng bằng test số
//   thật trên 10 bài) không thể nhận huy hiệu.
// - "Điều em đã học" chỉ khẳng định khi đạt chuẩn: >= 2 sao, hoặc
//   quality >= 0,75 + hành động đúng lần đầu. Chưa đạt thì result hiện
//   "Cần chơi lại"/điểm cần sửa theo thành phần yếu nhất (làn A P0).

export type WeakestComponent = 'signs' | 'prediction' | 'decision' | 'action';

export interface ResultGate {
  score: number;
  stars: number;
  quality: number;
  signalTapped: number;
  noiseTapped: number;
  actionCorrect: boolean;
  /** Đủ điều kiện hành vi cho huy hiệu (chưa xét tổng điểm >= 65). */
  badgeGateMet: boolean;
  /** Huy hiệu thật sự được trao ở lượt này (cổng hành vi + >= 2 sao). */
  badgeEarned: boolean;
  /** Được phép khẳng định "Điều em đã học" ở màn kết quả. */
  learnedReady: boolean;
  weakestComponent: WeakestComponent;
}

export function evaluateResultGate(lesson: GameLesson, state: GameState): ResultGate {
  const b = scoreBreakdown(lesson, state);
  // Placement: quality là trung bình nên 2 vị trí tốt + 1 vị trí lưng
  // chừng (0,5) vẫn avg 0,777 — huy hiệu cần mọi vị trí đã chọn >= 0,8
  // (làn D). Vị trí chết cây (< 0,35) đã bị mechanics trần quality 0,44
  // nên rơi vào cổng 0 sao ở dưới.
  const placementOk =
    lesson.mechanic?.mode !== 'placement' ||
    (state.decision.placementIds ?? []).every((id) => {
      const spot = (lesson.mechanic.placements ?? []).find((p) => p && p.id === id);
      return spot !== undefined && Number.isFinite(spot.quality) && spot.quality >= 0.8;
    });
  // Dự đoán sai không nhận huy hiệu/"Điều em đã học" (P1 T4-03): trước
  // đây dự đoán sai vẫn 2 sao + huy hiệu nhờ điểm bù các phần còn lại.
  const badgeGateMet =
    b.quality >= 0.75 &&
    b.predictionCorrect &&
    b.actionCorrect &&
    b.signalTapped >= 2 &&
    b.noiseTapped <= 1 &&
    placementOk;
  const stars =
    b.quality < 0.45 ? 0 : Math.min(starsForScore(b.total), badgeGateMet ? 3 : 1);
  // Thành phần yếu nhất theo tỉ lệ đạt; hòa thì ưu tiên an toàn:
  // quyết định > hành động > dự đoán > dấu hiệu.
  const ratios: Array<{ component: WeakestComponent; ratio: number }> = [
    { component: 'decision', ratio: b.quality },
    { component: 'action', ratio: b.actionCorrect ? 1 : 0 },
    { component: 'prediction', ratio: b.predictionCorrect ? 1 : 0 },
    { component: 'signs', ratio: b.signs / 20 },
  ];
  const weakestComponent = ratios.reduce((weakest, item) =>
    item.ratio < weakest.ratio ? item : weakest
  ).component;
  return {
    score: b.total,
    stars,
    quality: b.quality,
    signalTapped: b.signalTapped,
    noiseTapped: b.noiseTapped,
    actionCorrect: b.actionCorrect,
    badgeGateMet,
    badgeEarned: badgeGateMet && stars >= 2,
    learnedReady:
      b.predictionCorrect &&
      (stars >= 2 || (b.quality >= 0.75 && b.actionCorrect)),
    weakestComponent,
  };
}

export function starsForResult(lesson: GameLesson, state: GameState): number {
  return evaluateResultGate(lesson, state).stars;
}

// --- Validate quyết định (P1-5 vòng 3) -------------------------------------
// SET_DECISION: sanitize về đúng miền của mechanic (clamp slider theo
// [min,max], lọc id lạ/trùng, placement tối đa maxPlacements, allocation
// kẹp [min,max] từng nhóm và cắt phần vượt tổng ngân sách từ nhóm cuối).
// CONFIRM_DECISION: quyết định rỗng/thiếu/không hợp lệ là no-op, không
// sang consequence với outcome rác.

const finiteOrNull = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

export function sanitizeDecision(
  lesson: GameLesson,
  decision: DecisionValue
): DecisionValue {
  const m = lesson?.mechanic;
  if (!m || !decision || typeof decision !== 'object' || Array.isArray(decision)) {
    return {};
  }
  switch (m.mode) {
    case 'choice': {
      const valid = (m.choices ?? []).some((c) => c && c.id === decision.choiceId);
      return valid ? { choiceId: decision.choiceId } : {};
    }
    case 'sliders': {
      const sliders: Record<string, number> = {};
      for (const s of m.sliders ?? []) {
        const v = finiteOrNull(decision.sliders?.[s.id]);
        if (v === null) continue;
        const lo = finiteOrNull(s.min) ?? 0;
        const hi = finiteOrNull(s.max) ?? lo;
        sliders[s.id] = Math.min(Math.max(lo, hi), Math.max(Math.min(lo, hi), v));
      }
      return { sliders };
    }
    case 'allocation': {
      const groups = m.allocations ?? [];
      const budget = finiteOrNull(m.budget);
      const allocations: Record<string, number> = {};
      for (const g of groups) {
        const v = finiteOrNull(decision.allocations?.[g.id]);
        if (v === null) continue;
        const lo = Math.max(0, finiteOrNull(g.min) ?? 0);
        const hi = Math.max(lo, finiteOrNull(g.max) ?? budget ?? lo);
        allocations[g.id] = Math.min(hi, Math.max(lo, v));
      }
      if (budget !== null && budget >= 0) {
        let excess =
          Object.values(allocations).reduce((sum, v) => sum + v, 0) - budget;
        // Cắt phần vượt từ nhóm cuối ngược lên, không xuống dưới min của nhóm.
        for (let i = groups.length - 1; i >= 0 && excess > 1e-9; i -= 1) {
          const g = groups[i];
          if (!(g.id in allocations)) continue;
          const lo = Math.max(0, finiteOrNull(g.min) ?? 0);
          const cut = Math.min(excess, allocations[g.id] - lo);
          if (cut > 0) {
            allocations[g.id] -= cut;
            excess -= cut;
          }
        }
      }
      return { allocations };
    }
    case 'placement': {
      const validIds = new Set((m.placements ?? []).map((p) => p.id));
      const max =
        typeof m.maxPlacements === 'number' && m.maxPlacements > 0
          ? Math.floor(m.maxPlacements)
          : validIds.size;
      const placementIds = [...new Set(decision.placementIds ?? [])]
        .filter((id) => validIds.has(id))
        .slice(0, max);
      return { placementIds };
    }
    default:
      return {};
  }
}

export function isValidDecision(lesson: GameLesson, decision: DecisionValue): boolean {
  const m = lesson?.mechanic;
  if (!m || !decision || typeof decision !== 'object') return false;
  switch (m.mode) {
    case 'choice':
      return (m.choices ?? []).some((c) => c && c.id === decision.choiceId);
    case 'sliders': {
      const sliders = m.sliders ?? [];
      return (
        sliders.length > 0 &&
        sliders.every((s) => {
          const v = finiteOrNull(decision.sliders?.[s.id]);
          if (v === null) return false;
          const lo = Math.min(s.min, s.max);
          const hi = Math.max(s.min, s.max);
          return v >= lo && v <= hi;
        })
      );
    }
    case 'allocation': {
      const groups = m.allocations ?? [];
      if (groups.length === 0) return false;
      let total = 0;
      for (const g of groups) {
        const v = finiteOrNull(decision.allocations?.[g.id]);
        if (v === null) return false;
        const lo = Math.max(0, finiteOrNull(g.min) ?? 0);
        const hi = Math.max(lo, finiteOrNull(g.max) ?? Number.POSITIVE_INFINITY);
        if (v < lo || v > hi) return false;
        total += v;
      }
      const budget = finiteOrNull(m.budget);
      return budget === null || total <= budget + 1e-9;
    }
    case 'placement': {
      const ids = decision.placementIds ?? [];
      const validIds = new Set((m.placements ?? []).map((p) => p.id));
      const max =
        typeof m.maxPlacements === 'number' && m.maxPlacements > 0
          ? Math.floor(m.maxPlacements)
          : validIds.size;
      return (
        ids.length >= 1 &&
        ids.length <= max &&
        new Set(ids).size === ids.length &&
        ids.every((id) => validIds.has(id))
      );
    }
    default:
      return false;
  }
}

/** Ngưỡng chạm chặng Dấu hiệu: min(3, số signal thật), tối thiểu 1. */
export function requiredTapCount(lesson: GameLesson): number {
  const signalCount = (lesson.hotspots ?? []).filter((h) => h?.isSignal).length;
  return Math.min(3, Math.max(1, signalCount));
}

export function reduceGame(
  lesson: GameLesson,
  state: GameState,
  action: GameAction
): GameState {
  if (!lesson || !state || state.lessonId !== lesson.id || !action) return state;

  switch (action.type) {
    case 'RESTART':
      return createGameState(
        lesson,
        typeof action.seed === 'number' && Number.isFinite(action.seed)
          ? action.seed
          : state.seed + 1
      );

    case 'TAP_HOTSPOT': {
      if (state.stage !== 'signs') return state;
      const exists = (lesson.hotspots ?? []).some((h) => h && h.id === action.id);
      if (!exists || state.tappedHotspotIds.includes(action.id)) return state;
      return { ...state, tappedHotspotIds: [...state.tappedHotspotIds, action.id] };
    }

    case 'NEXT': {
      if (state.stage === 'observe') return { ...state, stage: 'signs' };
      if (state.stage === 'signs') {
        // Ít nhất 3 quan sát, nhưng không vượt số dấu hiệu thật của bài
        // (ct-xam-nhap-man chỉ có 2 signal: không ép chạm điểm nhiễu).
        return state.tappedHotspotIds.length >= requiredTapCount(lesson)
          ? { ...state, stage: 'predict' }
          : state;
      }
      if (state.stage === 'consequence') return { ...state, stage: 'explain' };
      return state; // predict/decide/explain/result: NEXT không nhảy chặng
    }

    case 'SELECT_PREDICTION': {
      if (state.stage !== 'predict' || state.predictionLocked) return state;
      const exists = (lesson.predict?.options ?? []).some((o) => o && o.id === action.id);
      if (!exists) return state;
      return { ...state, predictionId: action.id };
    }

    case 'LOCK_PREDICTION': {
      if (state.stage !== 'predict' || state.predictionLocked || !state.predictionId) {
        return state;
      }
      // Khóa bất biến + chuyển thẳng sang decide.
      return { ...state, predictionLocked: true, stage: 'decide' };
    }

    case 'SET_DECISION': {
      if (state.stage !== 'decide' || state.decisionConfirmed) return state;
      if (!action.decision || typeof action.decision !== 'object') return state;
      return { ...state, decision: sanitizeDecision(lesson, action.decision) };
    }

    case 'CONFIRM_DECISION': {
      if (state.stage !== 'decide' || state.decisionConfirmed) return state;
      // Quyết định rỗng/không hợp lệ: no-op, ở lại decide (P1-5).
      if (!isValidDecision(lesson, state.decision)) return state;
      const outcome = evaluateMechanic(lesson, state.decision);
      return { ...state, decisionConfirmed: true, outcome, stage: 'consequence' };
    }

    case 'SELECT_ACTION': {
      // P0 0.3.2: chấm lần chọn đầu và khóa ngay. Phản hồi đúng/sai +
      // actionWhy + safetyActions chỉ mở sau khi khóa (selectStageView),
      // nên không còn đường chọn sai -> xem giải thích -> đổi sang đúng
      // để lấy trọn 20 điểm hành động.
      if (state.stage !== 'explain' || state.actionLocked || state.actionId !== null) {
        return state;
      }
      const exists = (lesson.actionMission?.options ?? []).some(
        (o) => o && o.id === action.id
      );
      if (!exists) return state;
      return { ...state, actionId: action.id, actionLocked: true };
    }

    case 'FINISH': {
      if (state.stage !== 'explain' || !state.actionId) return state;
      const gate = evaluateResultGate(lesson, state);
      return { ...state, stage: 'result', score: gate.score, stars: gate.stars };
    }

    default:
      return state;
  }
}

// --- Selector chống lộ đáp án (P0-01) --------------------------------------
// UI chỉ được nhận view-model này. Trước khi khóa dự đoán, JSON của view
// không chứa correctOptionId / isSignal / quality / idealRanges /
// idealAllocations / why. Điểm chỉ xuất hiện ở stage 'result'.

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], seed: number): T[] {
  const rand = mulberry32(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface StageView {
  stage: GameStage;
  lessonId: string;
  title: string;
  intro: string;
  watchFor: string;
  tappedCount: number;
  /** Ngưỡng chạm để qua chặng Dấu hiệu, khớp cổng NEXT của engine. */
  requiredTapCount: number;
  hotspots: Array<{
    id: string;
    x: number;
    y: number;
    tapped: boolean;
    label: string | null;
  }>;
  predict: {
    prompt: string;
    options: Array<{ id: string; label: string; icon: string | null }>;
    selectedId: string | null;
    locked: boolean;
  };
  mechanic: {
    kind: string;
    mode: string;
    prompt: string;
    hint: string;
    choices: Array<{ id: string; label: string; icon: string | null; detail: string | null }>;
    sliders: Array<{
      id: string;
      label: string;
      min: number;
      max: number;
      step: number | null;
      unit: string | null;
      icon: string | null;
      initial: number | null;
      lowLabel: string | null;
      highLabel: string | null;
    }>;
    allocations: Array<{ id: string; label: string; icon: string | null; min: number | null; max: number | null; initial: number | null }>;
    budget: number | null;
    placements: Array<{ id: string; label: string; icon: string | null; x: number | null; y: number | null }>;
    maxPlacements: number | null;
  };
  decision: DecisionValue;
  decisionConfirmed: boolean;
  outcome: Outcome | null;
  action: {
    prompt: string;
    options: Array<{ id: string; label: string; icon: string | null }>;
    selectedId: string | null;
    /** Đã chọn lần đầu và khóa: UI disable mọi lựa chọn hành động. */
    locked: boolean;
  } | null;
  explain: {
    objectiveCauses: string[];
    subjectiveCauses: string[];
    safetyActions: string[];
    simulationLimit: string;
    predictWhy: string;
    predictCorrect: boolean;
    // P1-3 vòng 3: null cho tới khi học sinh chọn hành động — view không
    // chứa đáp án/lý do hành động trước khi chọn.
    actionWhy: string | null;
    actionCorrect: boolean | null;
    hotspots: Array<{ id: string; label: string; isSignal: boolean; explain: string }>;
  } | null;
  score: number | null;
  stars: number | null;
  badgeTitle: string | null;
  /** Cổng kết quả theo hành vi; chỉ tồn tại ở stage 'result'. */
  result: ResultGate | null;
}

export function selectStageView(lesson: GameLesson, state: GameState): StageView {
  const stage = state.stage;
  const tapped = new Set(state.tappedHotspotIds);
  const m = lesson.mechanic;
  const showOutcome =
    stage === 'consequence' || stage === 'explain' || stage === 'result';
  const showExplain = stage === 'explain' || stage === 'result';
  // Cổng sao/huy hiệu chỉ tính ở result để quality/thành phần không rò
  // ra UI trước khi hoàn thành.
  const resultGate = stage === 'result' ? evaluateResultGate(lesson, state) : null;

  return {
    stage,
    lessonId: lesson.id,
    title: lesson.title,
    intro: lesson.intro,
    watchFor: lesson.watchFor,
    tappedCount: state.tappedHotspotIds.length,
    requiredTapCount: requiredTapCount(lesson),
    // P0-01 vòng 3: xáo thứ tự hotspot theo seed lượt chơi (tọa độ trên
    // cảnh giữ nguyên theo từng điểm). Dữ liệu gốc 3 signal đứng đầu nên
    // không xáo thì DOM/tab/aria "Điểm quan sát 1-2-3" luôn là dấu hiệu
    // thật; sau xáo, số thứ tự aria đi theo thứ tự đã xáo này.
    hotspots: shuffled(
      (lesson.hotspots ?? []).map((h) => ({
        id: h.id,
        x: h.x,
        y: h.y,
        tapped: tapped.has(h.id),
        // Nhãn chỉ hiện sau khi chạm; không isSignal, không giải thích.
        label: tapped.has(h.id) ? h.label : null,
      })),
      state.seed ^ 0x85ebca6b
    ),
    predict: {
      prompt: lesson.predict?.prompt ?? '',
      // Xáo deterministic theo seed; chỉ id + label, không đáp án/lý do.
      options: shuffled(
        (lesson.predict?.options ?? []).map((o) => ({ id: o.id, label: o.label, icon: o.icon ?? null })),
        state.seed
      ),
      selectedId: state.predictionId,
      locked: state.predictionLocked,
    },
    mechanic: {
      kind: m?.kind ?? '',
      mode: m?.mode ?? '',
      prompt: m?.prompt ?? '',
      hint: m?.hint ?? '',
      // Lọc bỏ quality/sceneLevel/consequence của từng lựa chọn và XÁO thứ
      // tự theo seed (P0-01 vòng 3): vị trí lựa chọn tốt nhất không cố định.
      choices: shuffled(
        (m?.choices ?? []).map((c) => ({ id: c.id, label: c.label, icon: c.icon ?? null, detail: c.detail ?? null })),
        state.seed ^ 0xc2b2ae35
      ),
      sliders: (m?.sliders ?? []).map((s) => ({
        id: s.id,
        label: s.label,
        min: s.min,
        max: s.max,
        step: typeof s.step === 'number' ? s.step : null,
        unit: typeof s.unit === 'string' ? s.unit : null,
        icon: s.icon ?? null,
        initial: typeof s.initial === 'number' ? s.initial : null,
        lowLabel: s.lowLabel ?? null,
        highLabel: s.highLabel ?? null,
      })),
      allocations: (m?.allocations ?? []).map((a) => ({ id: a.id, label: a.label, icon: a.icon ?? null, min: typeof a.min === 'number' ? a.min : null, max: typeof a.max === 'number' ? a.max : null, initial: typeof a.initial === 'number' ? a.initial : null })),
      budget: typeof m?.budget === 'number' ? m.budget : null,
      // Xáo thứ tự vị trí đặt theo seed (P0-01 vòng 3): 3 vị trí đầu danh
      // sách gốc là top-3 quality ở ag-sat-bo-bien; tọa độ giữ nguyên.
      placements: shuffled(
        (m?.placements ?? []).map((p) => ({
          id: p.id,
          label: p.label,
          icon: p.icon ?? null,
          x: typeof p.x === 'number' ? p.x : null,
          y: typeof p.y === 'number' ? p.y : null,
        })),
        state.seed ^ 0x27d4eb2f
      ),
      maxPlacements: typeof m?.maxPlacements === 'number' ? m.maxPlacements : null,
    },
    decision: state.decision,
    decisionConfirmed: state.decisionConfirmed,
    outcome: showOutcome ? state.outcome : null,
    action: showExplain
      ? {
          prompt: lesson.actionMission?.prompt ?? '',
          options: shuffled(
            (lesson.actionMission?.options ?? []).map((o) => ({
              id: o.id,
              label: o.label,
              icon: o.icon ?? null,
            })),
            state.seed ^ 0x9e3779b9
          ),
          selectedId: state.actionId,
          locked: Boolean(state.actionLocked) || state.actionId !== null,
        }
      : null,
    explain: showExplain
      ? {
          objectiveCauses: lesson.explain?.objectiveCauses ?? [],
          subjectiveCauses: lesson.explain?.subjectiveCauses ?? [],
          // P1-3 vòng 3: "Hành động an toàn cần nhớ" chỉ mở sau khi học
          // sinh đã chọn hành động, không hiện đáp án trước câu hỏi.
          safetyActions:
            state.actionId === null ? [] : (lesson.explain?.safetyActions ?? []),
          simulationLimit: lesson.explain?.simulationLimit ?? '',
          predictWhy: lesson.predict?.why ?? '',
          predictCorrect: state.predictionId === lesson.predict?.correctOptionId,
          actionWhy:
            state.actionId === null ? null : (lesson.actionMission?.why ?? ''),
          actionCorrect:
            state.actionId === null
              ? null
              : state.actionId === lesson.actionMission?.correctOptionId,
          hotspots: (lesson.hotspots ?? []).map((h) => ({
            id: h.id,
            label: h.label,
            isSignal: Boolean(h.isSignal),
            explain:
              (h as { explainAfterLock?: string }).explainAfterLock ??
              (h as { explain?: string }).explain ??
              '',
          })),
        }
      : null,
    // Điểm/sao/huy hiệu chỉ tồn tại ở result (P0-01 + P0-11). Sao và huy
    // hiệu lấy từ cổng hành vi 0.3.2 (evaluateResultGate), không chỉ tổng
    // điểm: quality < 0,45 -> 0 sao; chưa qua cổng huy hiệu -> tối đa
    // 1 sao và badgeTitle null (progress.ts vì thế không lưu huy hiệu).
    score: resultGate ? resultGate.score : null,
    stars: resultGate ? resultGate.stars : null,
    badgeTitle: resultGate?.badgeEarned ? lesson.badgeTitle : null,
    result: resultGate,
  };
}

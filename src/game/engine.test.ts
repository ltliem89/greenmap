import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScore,
  createGameState,
  reduceGame,
  selectStageView,
  starsForScore,
  type GameState,
} from './engine';
import { loadProgress, recordResult, saveProgress } from './progress';
import { GAME_LESSONS } from './gameData';
import type { DecisionValue, GameLesson } from './gameTypes';

const lesson = {
  id: 'fake-lesson',
  provinceId: 'lang-son',
  provinceName: 'Lạng Sơn',
  hazard: 'landslide',
  title: 'Bài giả lập',
  lessonTitle: 'Bài học giả lập',
  difficulty: 1,
  durationMin: 4,
  learningObjectives: ['Mục tiêu 1', 'Mục tiêu 2'],
  intro: 'Cảnh mở đầu mô phỏng.',
  watchFor: 'Hãy nhìn kỹ sườn dốc.',
  hotspots: [
    { id: 'h1', x: 10, y: 20, label: 'Vết nứt mới', isSignal: true, explainAfterLock: 'Dấu hiệu thật 1.' },
    { id: 'h2', x: 30, y: 40, label: 'Đất phồng', isSignal: true, explainAfterLock: 'Dấu hiệu thật 2.' },
    { id: 'h3', x: 50, y: 60, label: 'Nước đục', isSignal: true, explainAfterLock: 'Dấu hiệu thật 3.' },
    { id: 'h4', x: 70, y: 20, label: 'Cây xanh', isSignal: false, explainAfterLock: 'Điểm nhiễu 1.' },
    { id: 'h5', x: 80, y: 50, label: 'Đá khô', isSignal: false, explainAfterLock: 'Điểm nhiễu 2.' },
    { id: 'h6', x: 20, y: 80, label: 'Chim bay', isSignal: false, explainAfterLock: 'Điểm nhiễu 3.' },
  ],
  predict: {
    prompt: 'Điều gì sắp xảy ra?',
    options: [
      { id: 'p1', label: 'Đất trượt xuống' },
      { id: 'p2', label: 'Không có gì' },
      { id: 'p3', label: 'Trời nắng lên' },
    ],
    correctOptionId: 'p1',
    why: 'WHY-PREDICT-SECRET vết nứt và nước đục.',
  },
  mechanic: {
    kind: 'fake-kind',
    mode: 'choice',
    prompt: 'Em quyết định thế nào?',
    hint: 'Gợi ý trung tính.',
    choices: [
      { id: 'safe', label: 'Ở lại nơi cao', quality: 0.95, sceneLevel: 0.15, consequence: 'Ở lại nên ổn.' },
      { id: 'mid', label: 'Đi đường vòng', quality: 0.55, sceneLevel: 0.5, consequence: 'Đi vòng nên chậm.' },
      { id: 'risky', label: 'Lội qua nước', quality: 0.1, sceneLevel: 0.9, consequence: 'Lội nước nguy hiểm.' },
    ],
    consequenceGood: 'Kết quả tốt trong mô phỏng.',
    consequenceMid: 'Kết quả lưng chừng trong mô phỏng.',
    consequenceBad: 'Kết quả xấu trong mô phỏng.',
  },
  explain: {
    objectiveCauses: ['Mưa lớn'],
    subjectiveCauses: ['Chặt cây'],
    safetyActions: ['Báo người lớn'],
    simulationLimit: 'Mô phỏng học tập, không phải số đo thật.',
  },
  actionMission: {
    prompt: 'Ở nhà em làm gì trước?',
    options: [
      { id: 'a1', label: 'Báo người lớn, tránh xa sườn dốc' },
      { id: 'a2', label: 'Ra xem vết nứt' },
      { id: 'a3', label: 'Không làm gì' },
    ],
    correctOptionId: 'a1',
    why: 'WHY-ACTION-SECRET tránh xa là an toàn nhất.',
  },
  badgeTitle: 'Thám tử sườn dốc',
  sources: [
    {
      claim: 'Dấu hiệu sạt lở',
      sourceOrg: 'Nguồn mẫu',
      sourceTitle: 'Tài liệu mẫu',
      publishedAt: 'CHƯA KIỂM CHỨNG',
      urlOrDocNo: '',
      verified: false,
    },
  ],
} as unknown as GameLesson;

function toPredict(seed = 7): GameState {
  let s = createGameState(lesson, seed);
  s = reduceGame(lesson, s, { type: 'NEXT' });
  for (const id of ['h1', 'h2', 'h3']) s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id });
  s = reduceGame(lesson, s, { type: 'NEXT' });
  return s;
}

function toExplain(decisionId = 'safe', predictionId = 'p1'): GameState {
  let s = toPredict();
  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: predictionId });
  s = reduceGame(lesson, s, { type: 'LOCK_PREDICTION' });
  s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: decisionId } });
  s = reduceGame(lesson, s, { type: 'CONFIRM_DECISION' });
  s = reduceGame(lesson, s, { type: 'NEXT' });
  return s;
}

test('happy path: observe -> signs -> predict -> decide -> consequence -> explain -> result', () => {
  let s = createGameState(lesson, 7);
  assert.equal(s.stage, 'observe');
  assert.equal(s.score, null);

  s = reduceGame(lesson, s, { type: 'NEXT' });
  assert.equal(s.stage, 'signs');
  for (const id of ['h1', 'h2', 'h3']) s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id });
  s = reduceGame(lesson, s, { type: 'NEXT' });
  assert.equal(s.stage, 'predict');

  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p1' });
  s = reduceGame(lesson, s, { type: 'LOCK_PREDICTION' });
  assert.equal(s.stage, 'decide'); // LOCK khóa + chuyển decide luôn
  assert.equal(s.predictionLocked, true);

  s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: 'safe' } });
  s = reduceGame(lesson, s, { type: 'CONFIRM_DECISION' });
  assert.equal(s.stage, 'consequence');
  assert.ok(s.outcome && s.outcome.quality > 0.9);
  assert.equal(s.score, null); // điểm chưa tồn tại trước result

  s = reduceGame(lesson, s, { type: 'NEXT' });
  assert.equal(s.stage, 'explain');
  s = reduceGame(lesson, s, { type: 'SELECT_ACTION', id: 'a1' });
  s = reduceGame(lesson, s, { type: 'FINISH' });
  assert.equal(s.stage, 'result');
  // 20 dấu hiệu + 20 dự đoán + 40*0.95=38 + 20 hành động = 98
  assert.equal(s.score, 98);
  assert.equal(s.stars, 3);
});

test('no stage skipping: invalid actions return state unchanged', () => {
  const start = createGameState(lesson, 1);
  // Từ observe không khóa dự đoán / xác nhận / kết thúc được.
  for (const action of [
    { type: 'LOCK_PREDICTION' },
    { type: 'CONFIRM_DECISION' },
    { type: 'FINISH' },
    { type: 'SELECT_PREDICTION', id: 'p1' },
    { type: 'SET_DECISION', decision: { choiceId: 'safe' } },
    { type: 'SELECT_ACTION', id: 'a1' },
    { type: 'TAP_HOTSPOT', id: 'h1' },
  ] as const) {
    assert.equal(reduceGame(lesson, start, action), start, `${action.type} must be no-op in observe`);
  }

  // Signs chưa chạm đủ 3 điểm thì NEXT bị chặn.
  let s = reduceGame(lesson, start, { type: 'NEXT' });
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'h1' });
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'h2' });
  assert.equal(reduceGame(lesson, s, { type: 'NEXT' }).stage, 'signs');
  // Chạm trùng / id lạ không tính thêm.
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'h1' });
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'khong-co' });
  assert.equal(s.tappedHotspotIds.length, 2);
  assert.equal(reduceGame(lesson, s, { type: 'NEXT' }).stage, 'signs');

  // Predict: NEXT không nhảy, chưa chọn thì không khóa được, không confirm được.
  const p = toPredict();
  assert.equal(reduceGame(lesson, p, { type: 'NEXT' }), p);
  assert.equal(reduceGame(lesson, p, { type: 'LOCK_PREDICTION' }), p);
  assert.equal(reduceGame(lesson, p, { type: 'CONFIRM_DECISION' }), p);
  assert.equal(reduceGame(lesson, p, { type: 'FINISH' }), p);

  // Explain: chưa chọn hành động thì FINISH bị chặn.
  const e = toExplain();
  assert.equal(reduceGame(lesson, e, { type: 'FINISH' }), e);
  assert.equal(reduceGame(lesson, e, { type: 'NEXT' }), e);
});

test('locked prediction and confirmed decision are immutable', () => {
  let s = toPredict();
  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p2' });
  // Đổi nháp trước khóa: được.
  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p1' });
  assert.equal(s.predictionId, 'p1');
  s = reduceGame(lesson, s, { type: 'LOCK_PREDICTION' });
  const afterLock = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p3' });
  assert.equal(afterLock.predictionId, 'p1');
  assert.equal(reduceGame(lesson, s, { type: 'LOCK_PREDICTION' }), s);

  s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: 'risky' } });
  s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: 'safe' } });
  s = reduceGame(lesson, s, { type: 'CONFIRM_DECISION' });
  const outcome = s.outcome;
  s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: 'risky' } });
  assert.equal(s.decision.choiceId, 'safe');
  assert.equal(s.outcome, outcome);
  assert.equal(reduceGame(lesson, s, { type: 'CONFIRM_DECISION' }), s);
});

test('score is null before result in state and view; probing gives no score/outcome', () => {
  let s = createGameState(lesson, 3);
  const stagesSeen: string[] = [];
  const check = (state: GameState) => {
    stagesSeen.push(state.stage);
    if (state.stage !== 'result') {
      assert.equal(state.score, null, `score leaked in ${state.stage}`);
      assert.equal(state.stars, null);
      assert.equal(selectStageView(lesson, state).score, null);
      assert.equal(selectStageView(lesson, state).stars, null);
    }
  };
  check(s);
  s = reduceGame(lesson, s, { type: 'NEXT' });
  // Dò: chạm mọi hotspot.
  for (const h of lesson.hotspots) s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: h.id });
  check(s);
  s = reduceGame(lesson, s, { type: 'NEXT' });
  // Dò: chọn mọi dự đoán nháp.
  for (const o of lesson.predict.options) {
    s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: o.id });
    check(s);
    assert.equal(s.outcome, null);
  }
  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p1' });
  s = reduceGame(lesson, s, { type: 'LOCK_PREDICTION' });
  // Dò: chỉnh mọi quyết định nháp, chưa xác nhận -> chưa outcome/điểm.
  for (const c of lesson.mechanic.choices ?? []) {
    s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: c.id } });
    check(s);
    assert.equal(s.outcome, null, 'outcome leaked before CONFIRM_DECISION');
  }
  assert.deepEqual(stagesSeen.slice(0, 2), ['observe', 'signs']);
});

test('selectStageView does not leak answers before prediction lock (P0-01)', () => {
  const states: GameState[] = [];
  let s = createGameState(lesson, 11);
  states.push(s); // observe
  s = reduceGame(lesson, s, { type: 'NEXT' });
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'h1' });
  states.push(s); // signs, 1 tapped
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'h4' });
  s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: 'h2' });
  s = reduceGame(lesson, s, { type: 'NEXT' });
  states.push(s); // predict, chưa khóa
  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p2' });
  states.push(s); // predict, đã chọn nháp, chưa khóa

  for (const state of states) {
    const json = JSON.stringify(selectStageView(lesson, state));
    for (const leaked of [
      'correctOptionId',
      'isSignal',
      'quality',
      'sceneLevel',
      'idealRanges',
      'idealAllocations',
      'explainAfterLock',
      'WHY-PREDICT-SECRET',
      'WHY-ACTION-SECRET',
      'Dấu hiệu thật',
      'Điểm nhiễu',
    ]) {
      assert.ok(!json.includes(leaked), `${state.stage}: view leaks "${leaked}"`);
    }
    const view = selectStageView(lesson, state);
    assert.equal(view.outcome, null);
    assert.equal(view.explain, null);
    assert.equal(view.action, null);
    // Nhãn hotspot chỉ hiện sau khi chạm.
    for (const h of view.hotspots) {
      if (!h.tapped) assert.equal(h.label, null);
    }
  }

  // Sau khóa (decide/consequence) vẫn không lộ why/isSignal tới explain.
  let d = reduceGame(lesson, s, { type: 'LOCK_PREDICTION' });
  let json = JSON.stringify(selectStageView(lesson, d));
  assert.ok(!json.includes('WHY-PREDICT-SECRET') && !json.includes('isSignal'));
  assert.ok(!json.includes('quality'), 'decide view must not leak choice quality');
  d = reduceGame(lesson, d, { type: 'SET_DECISION', decision: { choiceId: 'safe' } });
  d = reduceGame(lesson, d, { type: 'CONFIRM_DECISION' });
  json = JSON.stringify(selectStageView(lesson, d));
  assert.ok(!json.includes('WHY-PREDICT-SECRET') && !json.includes('isSignal'));
  assert.ok(selectStageView(lesson, d).outcome !== null);

  // Explain mới mở giải thích + đúng/sai.
  const e = reduceGame(lesson, d, { type: 'NEXT' });
  const explainView = selectStageView(lesson, e);
  assert.ok(explainView.explain);
  assert.ok(explainView.explain?.predictWhy.includes('WHY-PREDICT-SECRET'));
  assert.equal(explainView.explain?.predictCorrect, false); // đã khóa p2
  assert.equal(explainView.explain?.hotspots.filter((h) => h.isSignal).length, 3);
});

test('predict options shuffle deterministically by seed, all options present', () => {
  const orders = new Set<string>();
  for (let seed = 1; seed <= 30; seed += 1) {
    const s = toPredict(seed);
    const view = selectStageView(lesson, s);
    const ids = view.predict.options.map((o) => o.id);
    assert.deepEqual([...ids].sort(), ['p1', 'p2', 'p3']);
    // Cùng seed -> cùng thứ tự (tái lập được).
    assert.deepEqual(selectStageView(lesson, s).predict.options.map((o) => o.id), ids);
    orders.add(ids.join(','));
  }
  assert.ok(orders.size >= 3, `expected varied orders, got ${orders.size}`);
});

test('scoring: chạm hết 6 điểm dấu hiệu chỉ 8/20, nhánh sai không lên sao cao (P1-2 vòng 3)', () => {
  // Chạm 3 signal + 3 nhiễu: 20 - 4*3 = 8 điểm dấu hiệu (≤10).
  let s = createGameState(lesson, 5);
  s = reduceGame(lesson, s, { type: 'NEXT' });
  for (const h of lesson.hotspots) s = reduceGame(lesson, s, { type: 'TAP_HOTSPOT', id: h.id });
  s = reduceGame(lesson, s, { type: 'NEXT' });
  s = reduceGame(lesson, s, { type: 'SELECT_PREDICTION', id: 'p2' }); // sai
  s = reduceGame(lesson, s, { type: 'LOCK_PREDICTION' });
  s = reduceGame(lesson, s, { type: 'SET_DECISION', decision: { choiceId: 'risky' } });
  s = reduceGame(lesson, s, { type: 'CONFIRM_DECISION' });
  s = reduceGame(lesson, s, { type: 'NEXT' });
  s = reduceGame(lesson, s, { type: 'SELECT_ACTION', id: 'a2' }); // sai
  s = reduceGame(lesson, s, { type: 'FINISH' });
  // 8 + 0 + 40*0.1=4 + 0 = 12 -> 0 sao. Chọn nguy hiểm không thể điểm cao.
  assert.equal(s.score, 12);
  assert.equal(s.stars, 0);

  // Chỉ chạm nhiễu: dấu hiệu 0.
  const noiseOnly: GameState = {
    ...createGameState(lesson, 5),
    stage: 'explain',
    tappedHotspotIds: ['h4', 'h5', 'h6'],
    predictionId: 'p2',
    predictionLocked: true,
    actionId: 'a2',
  };
  assert.equal(computeScore(lesson, noiseOnly), 0);

  assert.equal(starsForScore(85), 3);
  assert.equal(starsForScore(84), 2);
  assert.equal(starsForScore(65), 2);
  assert.equal(starsForScore(64), 1);
  assert.equal(starsForScore(45), 1);
  assert.equal(starsForScore(44), 0);
  assert.equal(starsForScore(Number.NaN), 0);
});

test('RESTART returns clean observe state with new seed, no old locks carried', () => {
  const finished = (() => {
    let s = toExplain();
    s = reduceGame(lesson, s, { type: 'SELECT_ACTION', id: 'a1' });
    return reduceGame(lesson, s, { type: 'FINISH' });
  })();
  assert.equal(finished.stage, 'result');

  const restarted = reduceGame(lesson, finished, { type: 'RESTART', seed: 99 });
  assert.equal(restarted.stage, 'observe');
  assert.equal(restarted.seed, 99);
  assert.deepEqual(restarted.tappedHotspotIds, []);
  assert.equal(restarted.predictionId, null);
  assert.equal(restarted.predictionLocked, false);
  assert.equal(restarted.decisionConfirmed, false);
  assert.equal(restarted.outcome, null);
  assert.equal(restarted.score, null);

  const autoSeed = reduceGame(lesson, finished, { type: 'RESTART' });
  assert.equal(autoSeed.seed, finished.seed + 1);
});

test('progress: recordResult keeps best, counts plays, badge at >=2 stars; load/save robust', () => {
  let progress = recordResult(
    {},
    { lessonId: 'fake-lesson', score: 70, stars: 2, badgeTitle: 'Thám tử sườn dốc' },
    '2026-12-23T12:00:00.000Z'
  );
  assert.deepEqual(progress['fake-lesson'], {
    bestScore: 70,
    bestStars: 2,
    plays: 1,
    lastPlayedAt: '2026-12-23T12:00:00.000Z',
    badgeTitle: 'Thám tử sườn dốc',
  });

  // Lượt sau thấp hơn: giữ best + huy hiệu, plays tăng.
  progress = recordResult(
    progress,
    { lessonId: 'fake-lesson', score: 40, stars: 0, badgeTitle: 'Thám tử sườn dốc' },
    '2026-12-23T13:00:00.000Z'
  );
  assert.equal(progress['fake-lesson'].bestScore, 70);
  assert.equal(progress['fake-lesson'].bestStars, 2);
  assert.equal(progress['fake-lesson'].plays, 2);
  assert.equal(progress['fake-lesson'].badgeTitle, 'Thám tử sườn dốc');
  assert.equal(progress['fake-lesson'].lastPlayedAt, '2026-12-23T13:00:00.000Z');

  // Chưa đủ 2 sao thì chưa có huy hiệu.
  const noBadge = recordResult(
    {},
    { lessonId: 'x', score: 50, stars: 1, badgeTitle: 'Huy hiệu X' },
    '2026-12-23T12:00:00.000Z'
  );
  assert.equal(noBadge['x'].badgeTitle, null);

  // loadProgress: JSON hỏng / không phải object / storage ném lỗi -> {}.
  assert.deepEqual(loadProgress({ getItem: () => '{hong' }), {});
  assert.deepEqual(loadProgress({ getItem: () => '[1,2]' }), {});
  assert.deepEqual(loadProgress({ getItem: () => null }), {});
  assert.deepEqual(
    loadProgress({
      getItem: () => {
        throw new Error('blocked');
      },
    }),
    {}
  );

  // save -> load round-trip qua storage giả, đúng khóa greenmap_game_progress_v1.
  const store = new Map<string, string>();
  saveProgress(progress, { setItem: (k, v) => void store.set(k, v) });
  assert.ok(store.has('greenmap_game_progress_v1'));
  assert.deepEqual(loadProgress({ getItem: (k) => store.get(k) ?? null }), progress);
});

test('P0-01 vòng 3: hotspots/choices/placements xáo theo seed, vị trí tốt phân bố đều qua nhiều seed', () => {
  const SEEDS = 600;
  for (const real of GAME_LESSONS) {
    const signalIds = new Set(real.hotspots.filter((h) => h.isSignal).map((h) => h.id));
    const signalAtPosition = new Array(real.hotspots.length).fill(0);
    let firstThreeAllSignal = 0;
    const bestChoice = [...(real.mechanic.choices ?? [])].sort((a, b) => b.quality - a.quality)[0];
    const bestChoiceAt = new Array(real.mechanic.choices?.length ?? 0).fill(0);
    const topPlacements = new Set(
      [...(real.mechanic.placements ?? [])]
        .sort((a, b) => b.quality - a.quality)
        .slice(0, real.mechanic.maxPlacements ?? 3)
        .map((p) => p.id)
    );
    const topPlacementAt = new Array(real.mechanic.placements?.length ?? 0).fill(0);
    let firstThreeAllTop = 0;

    for (let seed = 1; seed <= SEEDS; seed += 1) {
      const view = selectStageView(real, createGameState(real, seed));
      // Đủ điểm, tọa độ giữ nguyên theo id (chỉ thứ tự/DOM/aria đổi).
      assert.deepEqual(
        view.hotspots.map((h) => h.id).sort(),
        real.hotspots.map((h) => h.id).sort()
      );
      for (const h of view.hotspots) {
        const orig = real.hotspots.find((o) => o.id === h.id);
        assert.equal(h.x, orig?.x, `${real.id}/${h.id} x đổi khi xáo`);
        assert.equal(h.y, orig?.y, `${real.id}/${h.id} y đổi khi xáo`);
      }
      view.hotspots.forEach((h, i) => {
        if (signalIds.has(h.id)) signalAtPosition[i] += 1;
      });
      if (view.hotspots.slice(0, 3).every((h) => signalIds.has(h.id))) {
        firstThreeAllSignal += 1;
      }
      if (bestChoice) {
        const idx = view.mechanic.choices.findIndex((c) => c.id === bestChoice.id);
        assert.ok(idx >= 0);
        bestChoiceAt[idx] += 1;
      }
      if (topPlacements.size > 0) {
        view.mechanic.placements.forEach((p, i) => {
          if (topPlacements.has(p.id)) topPlacementAt[i] += 1;
        });
        if (view.mechanic.placements.slice(0, 3).every((p) => topPlacements.has(p.id))) {
          firstThreeAllTop += 1;
        }
      }
    }

    // Signal không cố định ở 3 vị trí đầu: mỗi vị trí ~50% là signal
    // (3/6), 3 đầu toàn signal chỉ ~1/20 số seed như xáo đều thật.
    for (const count of signalAtPosition) {
      assert.ok(
        count > SEEDS * 0.35 && count < SEEDS * 0.65,
        `${real.id}: signal tại một vị trí ${count}/${SEEDS} lệch phân bố đều`
      );
    }
    assert.ok(
      firstThreeAllSignal < SEEDS * 0.12,
      `${real.id}: 3 hotspot đầu toàn signal ${firstThreeAllSignal}/${SEEDS} (lộ thứ tự)`
    );
    if (bestChoice) {
      for (const count of bestChoiceAt) {
        assert.ok(
          count > SEEDS * 0.12,
          `${real.id}: lựa chọn tốt nhất hiếm khi ở một vị trí (${count}/${SEEDS})`
        );
      }
    }
    if (topPlacements.size > 0) {
      for (const count of topPlacementAt) {
        assert.ok(
          count > SEEDS * 0.35 && count < SEEDS * 0.65,
          `${real.id}: placement top tại một vị trí ${count}/${SEEDS} lệch phân bố đều`
        );
      }
      assert.ok(
        firstThreeAllTop < SEEDS * 0.12,
        `${real.id}: 3 placement đầu toàn top-3 ${firstThreeAllTop}/${SEEDS} (lộ thứ tự)`
      );
    }
  }
});

test('P1-1/P1-2 vòng 3: trần tổng theo quality quyết định + điểm dấu hiệu chạm hết ≤10', () => {
  const perfectRest = (quality: number, tapped = ['h1', 'h2', 'h3']): GameState => ({
    ...createGameState(lesson, 5),
    stage: 'explain',
    tappedHotspotIds: tapped,
    predictionId: 'p1',
    predictionLocked: true,
    decisionConfirmed: true,
    outcome: {
      quality,
      level: quality >= 0.75 ? 'good' : quality >= 0.45 ? 'mid' : 'bad',
      sceneLevel: 0.5,
      headline: '',
      detail: '',
    },
    actionId: 'a1',
  });

  // Quyết định xấu + phần còn lại hoàn hảo: trần 64/59, tối đa 1 sao.
  assert.equal(computeScore(lesson, perfectRest(0.44)), 64);
  assert.equal(computeScore(lesson, perfectRest(0.3)), 64);
  assert.equal(computeScore(lesson, perfectRest(0.29)), 59);
  assert.equal(computeScore(lesson, perfectRest(0.15)), 59); // choice nguy hiểm nhất bài thật
  assert.equal(computeScore(lesson, perfectRest(0)), 59);
  assert.equal(starsForScore(computeScore(lesson, perfectRest(0.44))), 1);
  // Quyết định từ mid trở lên không bị trần.
  assert.equal(computeScore(lesson, perfectRest(0.45)), 78); // 20+20+18+20
  assert.equal(computeScore(lesson, perfectRest(0.92)), 97);
  assert.equal(computeScore(lesson, perfectRest(1)), 100);

  // Dấu hiệu: đúng 3 signal = 20; chạm hết 6 = 8 (≤10); 3 signal + 1 nhiễu = 16.
  const signsOnly = (tapped: string[]) =>
    computeScore(lesson, {
      ...perfectRest(0, tapped),
      predictionId: 'p2',
      actionId: 'a2',
    });
  assert.equal(signsOnly(['h1', 'h2', 'h3']), 20);
  assert.equal(signsOnly(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']), 8);
  assert.ok(signsOnly(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) <= 10);
  assert.equal(signsOnly(['h1', 'h2', 'h3', 'h4']), 16);
  assert.equal(signsOnly(['h4', 'h5', 'h6']), 0);

  // Qua luồng thật: quyết định risky (quality 0,1) + còn lại hoàn hảo
  // vẫn ≤59, 1 sao, không huy hiệu ở view result.
  let s = toExplain('risky', 'p1');
  s = reduceGame(lesson, s, { type: 'SELECT_ACTION', id: 'a1' });
  s = reduceGame(lesson, s, { type: 'FINISH' });
  assert.ok((s.score ?? 100) <= 59, `score ${s.score} vượt trần quality<0,3`);
  assert.ok((s.stars ?? 3) <= 1);
  assert.equal(selectStageView(lesson, s).badgeTitle, null);
});

test('P1-3 vòng 3: view explain không chứa actionWhy/actionCorrect/safetyActions trước khi chọn hành động', () => {
  const before = toExplain();
  const viewBefore = selectStageView(lesson, before);
  assert.equal(viewBefore.explain?.actionWhy, null);
  assert.equal(viewBefore.explain?.actionCorrect, null);
  assert.deepEqual(viewBefore.explain?.safetyActions, []);
  assert.ok(
    !JSON.stringify(viewBefore).includes('WHY-ACTION-SECRET'),
    'view explain rò actionWhy trước khi chọn'
  );

  // Sau khi chọn: giải thích mở ra để dạy (why + đúng/sai + hành động nhớ).
  const chosen = reduceGame(lesson, before, { type: 'SELECT_ACTION', id: 'a2' });
  const viewAfter = selectStageView(lesson, chosen);
  assert.ok(viewAfter.explain?.actionWhy?.includes('WHY-ACTION-SECRET'));
  assert.equal(viewAfter.explain?.actionCorrect, false);
  assert.deepEqual(viewAfter.explain?.safetyActions, ['Báo người lớn']);
});

test('P1-5 vòng 3: CONFIRM quyết định rỗng/không hợp lệ là no-op; SET_DECISION clamp/kiểm miền', () => {
  const decideState = (real: GameLesson): GameState => ({
    ...createGameState(real, 3),
    stage: 'decide',
    predictionId: real.predict.correctOptionId,
    predictionLocked: true,
  });

  for (const real of GAME_LESSONS) {
    const s = decideState(real);
    // Rỗng: không sang consequence.
    assert.equal(reduceGame(real, s, { type: 'CONFIRM_DECISION' }), s, `${real.id}: CONFIRM {} phải no-op`);
    const emptySet = reduceGame(real, s, { type: 'SET_DECISION', decision: {} });
    assert.equal(
      reduceGame(real, emptySet, { type: 'CONFIRM_DECISION' }).stage,
      'decide',
      `${real.id}: CONFIRM sau SET {} phải ở lại decide`
    );
  }

  const byMode = (mode: string) => GAME_LESSONS.find((l) => l.mechanic.mode === mode) as GameLesson;

  // Choice: id lạ bị lọc, confirm no-op; id thật confirm được.
  const choiceLesson = byMode('choice');
  let s = decideState(choiceLesson);
  s = reduceGame(choiceLesson, s, { type: 'SET_DECISION', decision: { choiceId: 'khong-co' } });
  assert.deepEqual(s.decision, {});
  assert.equal(reduceGame(choiceLesson, s, { type: 'CONFIRM_DECISION' }), s);
  const validChoice = choiceLesson.mechanic.choices?.[0].id as string;
  s = reduceGame(choiceLesson, s, { type: 'SET_DECISION', decision: { choiceId: validChoice } });
  assert.equal(reduceGame(choiceLesson, s, { type: 'CONFIRM_DECISION' }).stage, 'consequence');

  // Sliders: ngoài [min,max] bị clamp; thiếu thanh thì confirm no-op.
  const sliderLesson = byMode('sliders');
  s = decideState(sliderLesson);
  const over: Record<string, number> = {};
  for (const spec of sliderLesson.mechanic.sliders ?? []) over[spec.id] = spec.max + 500;
  s = reduceGame(sliderLesson, s, { type: 'SET_DECISION', decision: { sliders: over } });
  for (const spec of sliderLesson.mechanic.sliders ?? []) {
    assert.equal(s.decision.sliders?.[spec.id], spec.max, `${spec.id} chưa clamp về max`);
  }
  assert.equal(reduceGame(sliderLesson, s, { type: 'CONFIRM_DECISION' }).stage, 'consequence');
  const firstSlider = sliderLesson.mechanic.sliders?.[0];
  s = decideState(sliderLesson);
  s = reduceGame(sliderLesson, s, {
    type: 'SET_DECISION',
    decision: { sliders: { [firstSlider?.id as string]: Number.NaN } },
  });
  assert.equal(reduceGame(sliderLesson, s, { type: 'CONFIRM_DECISION' }), s);

  // Placement: quá maxPlacements bị cắt, id lạ/trùng bị lọc, rỗng no-op.
  const placementLesson = byMode('placement');
  s = decideState(placementLesson);
  const allIds = (placementLesson.mechanic.placements ?? []).map((p) => p.id);
  s = reduceGame(placementLesson, s, {
    type: 'SET_DECISION',
    decision: { placementIds: [...allIds, allIds[0], 'khong-co'] },
  });
  assert.equal(s.decision.placementIds?.length, placementLesson.mechanic.maxPlacements);
  assert.equal(reduceGame(placementLesson, s, { type: 'CONFIRM_DECISION' }).stage, 'consequence');
  s = decideState(placementLesson);
  s = reduceGame(placementLesson, s, { type: 'SET_DECISION', decision: { placementIds: [] } });
  assert.equal(reduceGame(placementLesson, s, { type: 'CONFIRM_DECISION' }), s);

  // Allocation: vượt max nhóm bị kẹp, tổng vượt ngân sách bị cắt về ≤ budget;
  // thiếu nhóm thì confirm no-op.
  const allocLesson = byMode('allocation');
  s = decideState(allocLesson);
  const greedy: Record<string, number> = {};
  for (const g of allocLesson.mechanic.allocations ?? []) greedy[g.id] = g.max + 1000;
  s = reduceGame(allocLesson, s, { type: 'SET_DECISION', decision: { allocations: greedy } });
  const total = Object.values(s.decision.allocations ?? {}).reduce((a, b) => a + b, 0);
  assert.ok(total <= (allocLesson.mechanic.budget ?? 0) + 1e-9, `tổng allocation ${total} vượt budget`);
  for (const g of allocLesson.mechanic.allocations ?? []) {
    const v = s.decision.allocations?.[g.id] ?? -1;
    assert.ok(v >= g.min && v <= g.max, `${g.id}=${v} ngoài [${g.min},${g.max}]`);
  }
  assert.equal(reduceGame(allocLesson, s, { type: 'CONFIRM_DECISION' }).stage, 'consequence');
  s = decideState(allocLesson);
  const partial: DecisionValue = { allocations: { [(allocLesson.mechanic.allocations?.[0].id as string)]: 1 } };
  s = reduceGame(allocLesson, s, { type: 'SET_DECISION', decision: partial });
  assert.equal(reduceGame(allocLesson, s, { type: 'CONFIRM_DECISION' }), s);
});

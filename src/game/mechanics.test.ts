import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMechanic, levelForQuality } from './mechanics';
import type { GameLesson, MechanicConfig } from './gameTypes';
import { GAME_LESSONS } from './gameData';

function lessonWith(mechanic: MechanicConfig): GameLesson {
  return {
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
      { id: 'h1', x: 10, y: 20, label: 'Vết nứt mới', isSignal: true, explainAfterLock: 'Dấu hiệu thật.' },
      { id: 'h2', x: 30, y: 40, label: 'Đất phồng', isSignal: true, explainAfterLock: 'Dấu hiệu thật.' },
      { id: 'h3', x: 50, y: 60, label: 'Nước đục', isSignal: true, explainAfterLock: 'Dấu hiệu thật.' },
      { id: 'h4', x: 70, y: 20, label: 'Cây xanh', isSignal: false, explainAfterLock: 'Điểm nhiễu.' },
      { id: 'h5', x: 80, y: 50, label: 'Đá khô', isSignal: false, explainAfterLock: 'Điểm nhiễu.' },
      { id: 'h6', x: 20, y: 80, label: 'Chim bay', isSignal: false, explainAfterLock: 'Điểm nhiễu.' },
    ],
    predict: {
      prompt: 'Điều gì sắp xảy ra?',
      options: [
        { id: 'p1', label: 'Đất trượt xuống' },
        { id: 'p2', label: 'Không có gì' },
        { id: 'p3', label: 'Trời nắng lên' },
      ],
      correctOptionId: 'p1',
      why: 'Vết nứt + nước đục là dấu hiệu trượt.',
    },
    mechanic,
    explain: {
      objectiveCauses: ['Mưa lớn'],
      subjectiveCauses: ['Chặt cây'],
      safetyActions: ['Báo người lớn'],
      simulationLimit: 'Mô phỏng học tập, không phải số đo thật.',
    },
    actionMission: {
      prompt: 'Ở nhà em làm gì trước?',
      options: [
        { id: 'a1', label: 'Báo người lớn và tránh xa sườn dốc' },
        { id: 'a2', label: 'Ra xem vết nứt' },
        { id: 'a3', label: 'Không làm gì' },
      ],
      correctOptionId: 'a1',
      why: 'Tránh xa và báo người lớn là an toàn nhất.',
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
}

const base = {
  kind: 'fake-kind',
  prompt: 'Em quyết định thế nào?',
  hint: 'Gợi ý trung tính.',
  consequenceGood: 'Kết quả tốt. Mọi người ổn trong mô phỏng.',
  consequenceMid: 'Kết quả lưng chừng. Vẫn còn rủi ro trong mô phỏng.',
  consequenceBad: 'Kết quả xấu. Nguy hiểm xảy ra trong mô phỏng.',
} as const;

test('level thresholds: >=0.75 good, >=0.45 mid, else bad', () => {
  assert.equal(levelForQuality(1), 'good');
  assert.equal(levelForQuality(0.75), 'good');
  assert.equal(levelForQuality(0.74), 'mid');
  assert.equal(levelForQuality(0.45), 'mid');
  assert.equal(levelForQuality(0.44), 'bad');
  assert.equal(levelForQuality(0), 'bad');
  assert.equal(levelForQuality(Number.NaN), 'bad');
});

test('choice: good > mid > bad, unselected/unknown = 0 bad, consequence of pick used', () => {
  const lesson = lessonWith({
    ...base,
    mode: 'choice',
    choices: [
      { id: 'safe', label: 'Ở lại nơi cao', quality: 0.95, sceneLevel: 0.15, consequence: 'Ở lại nên ổn. Nước rút dần.' },
      { id: 'mid', label: 'Đi đường vòng', quality: 0.55, sceneLevel: 0.5, consequence: 'Đi vòng nên chậm. Nước vẫn cao.' },
      { id: 'risky', label: 'Lội qua nước', quality: 0.1, sceneLevel: 0.9, consequence: 'Lội nước rất nguy hiểm. Dòng chảy xiết.' },
    ],
  } as unknown as MechanicConfig);

  const good = evaluateMechanic(lesson, { choiceId: 'safe' });
  const mid = evaluateMechanic(lesson, { choiceId: 'mid' });
  const bad = evaluateMechanic(lesson, { choiceId: 'risky' });
  assert.ok(good.quality > mid.quality && mid.quality > bad.quality);
  assert.equal(good.level, 'good');
  assert.equal(mid.level, 'mid');
  assert.equal(bad.level, 'bad');
  assert.equal(good.sceneLevel, 0.15);
  assert.ok(good.detail.includes('Ở lại nên ổn'));
  assert.equal(good.headline, 'Ở lại nên ổn.');

  for (const decision of [{}, { choiceId: 'khong-ton-tai' }, { choiceId: undefined }]) {
    const none = evaluateMechanic(lesson, decision);
    assert.equal(none.quality, 0);
    assert.equal(none.level, 'bad');
    assert.ok(none.detail.includes('Kết quả xấu'));
  }
});

test('placement: good spots > weak spots, missing spots penalised, sceneLevel = 1-quality clamped', () => {
  const lesson = lessonWith({
    ...base,
    mode: 'placement',
    maxPlacements: 3,
    placements: [
      { id: 's1', label: 'Bờ sóng mạnh', x: 10, y: 50, quality: 0.95, consequence: 'Cây chắn sóng tốt.' },
      { id: 's2', label: 'Cửa sông', x: 50, y: 50, quality: 0.9 },
      { id: 's3', label: 'Bờ cong', x: 90, y: 50, quality: 0.85 },
      { id: 'w1', label: 'Chỗ sóng yếu', x: 30, y: 20, quality: 0.2, consequence: 'Trồng chỗ sóng yếu, bờ mạnh vẫn trống.' },
      { id: 'w2', label: 'Sau nhà', x: 60, y: 20, quality: 0.15 },
      { id: 'w3', label: 'Đất khô', x: 80, y: 20, quality: 0.1 },
    ],
  } as unknown as MechanicConfig);

  const good = evaluateMechanic(lesson, { placementIds: ['s1', 's2', 's3'] });
  const mid = evaluateMechanic(lesson, { placementIds: ['s1', 'w1', 'w2'] });
  const bad = evaluateMechanic(lesson, { placementIds: ['w1', 'w2', 'w3'] });
  assert.ok(good.quality > mid.quality && mid.quality > bad.quality);
  assert.equal(good.level, 'good');
  assert.equal(bad.level, 'bad');
  assert.ok(Math.abs(good.sceneLevel - Math.max(0.1, 1 - good.quality)) < 1e-9);

  // Thiếu điểm đặt (1/3) bị phạt rõ so với đủ 3 điểm tốt.
  const missing = evaluateMechanic(lesson, { placementIds: ['s1'] });
  assert.ok(missing.quality < good.quality / 2, `missing ${missing.quality} vs full ${good.quality}`);
  assert.ok(missing.sceneLevel >= 0.1 && missing.sceneLevel <= 0.95);

  // Không chọn / id lạ / trùng id không crash, không cộng dồn.
  assert.equal(evaluateMechanic(lesson, {}).quality, 0);
  assert.equal(evaluateMechanic(lesson, { placementIds: ['la'] }).quality, 0);
  const dup = evaluateMechanic(lesson, { placementIds: ['s1', 's1', 's1'] });
  assert.ok(dup.quality <= missing.quality + 1e-9);
});

test('sliders: inside ideal range = 1, steep falloff + product outside, NaN/missing = 0', () => {
  const lesson = lessonWith({
    ...base,
    mode: 'sliders',
    sliders: [
      { id: 'gate', label: 'Độ mở cống', min: 0, max: 100, step: 5, unit: '%' },
      { id: 'pump', label: 'Mức bơm', min: 0, max: 10, step: 1 },
    ],
    idealRanges: { gate: [20, 30], pump: [3, 4] },
  } as unknown as MechanicConfig);

  const good = evaluateMechanic(lesson, { sliders: { gate: 25, pump: 3 } });
  assert.equal(good.quality, 1);
  assert.equal(good.level, 'good');
  assert.equal(good.sceneLevel, 0.1); // kẹp dưới 0.1

  const mid = evaluateMechanic(lesson, { sliders: { gate: 70, pump: 4 } });
  // gate lệch 40/100 khỏi ideal: s = max(1-40/30, 0,1*(1-40/100)) = 0,06;
  // pump trong ideal: 1 -> quality = tích = 0,06 (không còn trung bình 0,85).
  const worse = evaluateMechanic(lesson, { sliders: { gate: 100, pump: 10 } });
  assert.ok(good.quality > mid.quality && mid.quality > worse.quality);
  assert.equal(worse.level, 'bad');

  const nan = evaluateMechanic(lesson, { sliders: { gate: Number.NaN, pump: 4 } });
  assert.equal(nan.quality, 0); // thiếu/NaN một thanh -> quyết định hỏng
  assert.equal(evaluateMechanic(lesson, {}).quality, 0);
  assert.equal(evaluateMechanic(lesson, { sliders: {} }).level, 'bad');
});

test('allocation: near ideal > skewed > empty; over budget and essential-zero penalised hard', () => {
  const lesson = lessonWith({
    ...base,
    mode: 'allocation',
    budget: 10,
    allocations: [
      { id: 'people', label: 'Người', essential: true },
      { id: 'crops', label: 'Cây trồng', essential: true },
      { id: 'animals', label: 'Vật nuôi', essential: false },
    ],
    idealAllocations: { people: 5, crops: 3, animals: 2 },
  } as unknown as MechanicConfig);

  const good = evaluateMechanic(lesson, { allocations: { people: 5, crops: 3, animals: 2 } });
  assert.equal(good.quality, 1);
  assert.equal(good.level, 'good');

  const mid = evaluateMechanic(lesson, { allocations: { people: 4, crops: 3, animals: 3 } });
  const bad = evaluateMechanic(lesson, { allocations: { people: 1, crops: 1, animals: 8 } });
  assert.ok(good.quality > mid.quality && mid.quality > bad.quality);

  // Vượt budget: cấp đúng tỉ lệ lý tưởng nhưng gấp đôi -> bị phạt mạnh.
  const over = evaluateMechanic(lesson, { allocations: { people: 10, crops: 6, animals: 4 } });
  assert.ok(over.quality < 0.35, `over-budget quality ${over.quality} must be penalised`);
  assert.equal(over.level, 'bad');

  // Nhóm thiết yếu = 0 bị phạt so với cấp đủ.
  const essentialZero = evaluateMechanic(lesson, { allocations: { people: 0, crops: 3, animals: 2 } });
  const essentialFed = evaluateMechanic(lesson, { allocations: { people: 5, crops: 3, animals: 2 } });
  assert.ok(essentialZero.quality < essentialFed.quality * 0.6);

  assert.equal(evaluateMechanic(lesson, {}).quality, 0);
  const nan = evaluateMechanic(lesson, {
    allocations: { people: Number.NaN, crops: Number.NaN, animals: Number.NaN },
  });
  assert.equal(nan.quality, 0);
  assert.equal(nan.level, 'bad');
});

test('evaluateMechanic never crashes on broken lesson/decision and is pure', () => {
  const broken = lessonWith({ ...base, mode: 'choice' } as unknown as MechanicConfig);
  assert.equal(evaluateMechanic(broken, { choiceId: 'x' }).quality, 0);
  assert.equal(
    evaluateMechanic(null as unknown as GameLesson, {}).quality,
    0
  );
  assert.equal(
    evaluateMechanic(broken, null as unknown as Record<string, never>).quality,
    0
  );

  const lesson = lessonWith({
    ...base,
    mode: 'allocation',
    budget: 10,
    allocations: [{ id: 'a', label: 'A', essential: true }],
    idealAllocations: { a: 10 },
  } as unknown as MechanicConfig);
  const decision = Object.freeze({ allocations: Object.freeze({ a: 10 }) });
  const first = evaluateMechanic(lesson, decision);
  const second = evaluateMechanic(lesson, decision);
  assert.deepEqual(first, second);
  assert.ok(first.quality >= 0 && first.quality <= 1);
  assert.ok(first.sceneLevel >= 0.1 && first.sceneLevel <= 0.95);
});

test('P0-11 vòng 3: 4 bài sliders thật — midpoint ≤0,6, initial ≤0,55, ideal = 1, đơn điệu đúng chiều', () => {
  const sliderLessons = GAME_LESSONS.filter((l) => l.mechanic.mode === 'sliders');
  assert.equal(sliderLessons.length, 4);
  for (const lesson of sliderLessons) {
    const m = lesson.mechanic;
    const mid: Record<string, number> = {};
    const init: Record<string, number> = {};
    const ideal: Record<string, number> = {};
    for (const s of m.sliders ?? []) {
      mid[s.id] = (s.min + s.max) / 2;
      init[s.id] = s.initial;
      const r = m.idealRanges?.[s.id] ?? [s.min, s.max];
      ideal[s.id] = (r[0] + r[1]) / 2;
    }
    const qMid = evaluateMechanic(lesson, { sliders: mid }).quality;
    const qInit = evaluateMechanic(lesson, { sliders: init }).quality;
    const qIdeal = evaluateMechanic(lesson, { sliders: ideal }).quality;
    assert.ok(qMid <= 0.6, `${lesson.id}: midpoint quality ${qMid} > 0.6 (đoán mò giữa thanh)`);
    assert.ok(qMid < 0.75, `${lesson.id}: kéo giữa quality ${qMid} phải < 0,75 (cổng huy hiệu 0.3.2)`);
    assert.ok(qInit <= 0.55, `${lesson.id}: initial quality ${qInit} > 0.55 (không chạm)`);
    assert.equal(qIdeal, 1, `${lesson.id}: trong ideal phải = 1`);

    // Đơn điệu: giữ các thanh khác ở ideal, kéo từng thanh từ đầu xa về
    // phía ideal thì quality không giảm; qua khỏi ideal sang phía kia thì
    // không tăng. (Giữ chiều khoa học của idealRanges, không hoàn tác.)
    for (const s of m.sliders ?? []) {
      const r = m.idealRanges?.[s.id] ?? [s.min, s.max];
      const lo = Math.min(r[0], r[1]);
      const hi = Math.max(r[0], r[1]);
      const sweep = (from: number, to: number) => {
        let prev = -1;
        for (let i = 0; i <= 10; i += 1) {
          const v = from + ((to - from) * i) / 10;
          const q = evaluateMechanic(lesson, { sliders: { ...ideal, [s.id]: v } }).quality;
          assert.ok(q >= prev - 1e-9, `${lesson.id}/${s.id}: quality giảm khi tiến về ideal tại ${v}`);
          prev = q;
        }
        return prev;
      };
      if (lo > s.min) assert.equal(sweep(s.min, lo), 1);
      if (hi < s.max) assert.equal(sweep(s.max, hi), 1);
    }
  }
});

test('P1-4 vòng 3: 3 bài allocation thật — chia đều ≤0,65, optimum = 1, bỏ trắng thiết yếu ≤0,5, cực đoan thấp', () => {
  const allocLessons = GAME_LESSONS.filter((l) => l.mechanic.mode === 'allocation');
  assert.equal(allocLessons.length, 3);
  for (const lesson of allocLessons) {
    const m = lesson.mechanic;
    const groups = m.allocations ?? [];
    const budget = m.budget ?? 0;
    const even: Record<string, number> = {};
    const ideal: Record<string, number> = {};
    for (const g of groups) {
      even[g.id] = budget / groups.length;
      ideal[g.id] = m.idealAllocations?.[g.id] ?? 0;
    }
    const qEven = evaluateMechanic(lesson, { allocations: even }).quality;
    assert.ok(qEven <= 0.65, `${lesson.id}: chia đều quality ${qEven} > 0.65`);
    assert.ok(qEven < 0.75, `${lesson.id}: chia đều quality ${qEven} phải < 0,75 (cổng huy hiệu 0.3.2)`);
    assert.equal(
      evaluateMechanic(lesson, { allocations: ideal }).quality,
      1,
      `${lesson.id}: optimum phải = 1`
    );
    // Bỏ trắng từng nhóm thiết yếu (còn lại đúng ideal) -> trần ≤0,5.
    for (const g of groups) {
      const blanked = { ...ideal, [g.id]: 0 };
      const q = evaluateMechanic(lesson, { allocations: blanked }).quality;
      assert.ok(q <= 0.5, `${lesson.id}: bỏ trắng ${g.id} quality ${q} > 0.5`);
    }
    // Cực đoan một phía: dồn hết ngân sách vào nhóm đầu, bỏ trắng còn lại.
    const extreme: Record<string, number> = {};
    groups.forEach((g, i) => {
      extreme[g.id] = i === 0 ? Math.min(g.max, budget) : 0;
    });
    const qExtreme = evaluateMechanic(lesson, { allocations: extreme }).quality;
    assert.ok(qExtreme < 0.2, `${lesson.id}: cực đoan một phía quality ${qExtreme} chưa thấp`);
    assert.equal(evaluateMechanic(lesson, { allocations: extreme }).level, 'bad');
  }
});

test('0.3.2: placement chứa vị trí chết cây (<0,35) bị trần quality 0,44, không pha loãng bằng trung bình', () => {
  const lesson = lessonWith({
    ...base,
    mode: 'placement',
    maxPlacements: 3,
    placements: [
      { id: 's1', label: 'Bãi bồi ổn định', x: 10, y: 50, quality: 0.95 },
      { id: 's2', label: 'Khoảng trống hàng cây', x: 50, y: 50, quality: 0.9 },
      { id: 's3', label: 'Khúc quanh bờ', x: 90, y: 50, quality: 0.85 },
      { id: 'mid', label: 'Trong đê', x: 30, y: 20, quality: 0.5 },
      { id: 'edge', label: 'Mép bãi', x: 60, y: 20, quality: 0.35 },
      { id: 'dead', label: 'Nước sâu xa bờ', x: 80, y: 20, quality: 0.15 },
    ],
  } as unknown as MechanicConfig);

  // avg(0,95; 0,9; 0,15) = 0,667 từng đủ lấy sao cao nhờ điểm bù;
  // nay trần 0,44 -> engine cho 0 sao/không huy hiệu.
  const withDead = evaluateMechanic(lesson, { placementIds: ['s1', 's2', 'dead'] });
  assert.ok(withDead.quality <= 0.44, `combo chết cây quality ${withDead.quality} > 0,44`);
  assert.equal(withDead.level, 'bad');

  // Biên 0,35 không bị trần chết cây (chỉ < 0,35), nhưng avg vẫn < 0,75
  // nên không qua cổng huy hiệu.
  const withEdge = evaluateMechanic(lesson, { placementIds: ['s1', 's2', 'edge'] });
  assert.ok(Math.abs(withEdge.quality - (0.95 + 0.9 + 0.35) / 3) < 1e-9);
  assert.ok(withEdge.quality < 0.75);

  // Vị trí lưng chừng 0,5: quality avg 0,783 giữ nguyên ở mechanics
  // (cổng huy hiệu mọi vị trí >= 0,8 nằm ở engine, không bóp quality).
  const withMid = evaluateMechanic(lesson, { placementIds: ['s1', 's2', 'mid'] });
  assert.ok(Math.abs(withMid.quality - (0.95 + 0.9 + 0.5) / 3) < 1e-9);

  // Top-3 thật sự tốt vẫn quality cao.
  const top = evaluateMechanic(lesson, { placementIds: ['s1', 's2', 's3'] });
  assert.ok(top.quality >= 0.75 && top.level === 'good');
});

test('0.3.2: quality đoán mò 10 bài thật đều < 0,75; phương án nguy hiểm nhất choice <= 0,15', () => {
  // Số tính bằng evaluateMechanic thật trên gameData thật (mô phỏng
  // tính từ code, không phải đo học sinh): mid choice 0,58; kéo giữa
  // sliders 0,083-0,579; chia đều allocation 0,468-0,603; placement
  // 2 tốt + chết cây bị trần 0,44. Tất cả dưới cổng huy hiệu 0,75.
  for (const lesson of GAME_LESSONS) {
    const m = lesson.mechanic;
    let guessyQuality: number;
    if (m.mode === 'choice') {
      const sorted = [...(m.choices ?? [])].sort((a, b) => b.quality - a.quality);
      guessyQuality = evaluateMechanic(lesson, { choiceId: sorted[1].id }).quality;
      const worst = evaluateMechanic(lesson, {
        choiceId: sorted[sorted.length - 1].id,
      }).quality;
      assert.ok(worst <= 0.15, `${lesson.id}: choice nguy hiểm nhất quality ${worst} > 0,15`);
      assert.ok(sorted[0].quality >= 0.75, `${lesson.id}: choice tốt nhất phải qua cổng huy hiệu`);
    } else if (m.mode === 'sliders') {
      const mid = Object.fromEntries((m.sliders ?? []).map((s) => [s.id, (s.min + s.max) / 2]));
      guessyQuality = evaluateMechanic(lesson, { sliders: mid }).quality;
    } else if (m.mode === 'allocation') {
      const groups = m.allocations ?? [];
      const even = Object.fromEntries(groups.map((g) => [g.id, (m.budget ?? 0) / groups.length]));
      guessyQuality = evaluateMechanic(lesson, { allocations: even }).quality;
    } else {
      const sorted = [...(m.placements ?? [])].sort((a, b) => b.quality - a.quality);
      const max = m.maxPlacements ?? 3;
      guessyQuality = evaluateMechanic(lesson, {
        placementIds: [...sorted.slice(0, max - 1).map((p) => p.id), sorted[sorted.length - 1].id],
      }).quality;
      assert.ok(
        guessyQuality <= 0.44,
        `${lesson.id}: placement chứa vị trí chết cây quality ${guessyQuality} > 0,44`
      );
    }
    assert.ok(
      guessyQuality < 0.75,
      `${lesson.id} (${m.mode}): đoán mò quality ${guessyQuality} phải < 0,75`
    );
  }
});

test('0.3.8 ag-han-man: hậu quả phân bổ theo phân bổ thật, không báo thiếu nhóm đã cấp đủ/dư', () => {
  const lesson = GAME_LESSONS.find((l) => l.id === 'ag-han-man');
  assert.ok(lesson, 'ag-han-man exists');
  const alloc = (nuocUong: number, lua: number, tom: number) =>
    evaluateMechanic(lesson, {
      allocations: { 'nuoc-uong': nuocUong, lua, tom },
    });

  // Ca lỗi gốc: uống 12 (dư so với mức cần mô phỏng 7), lúa 8 (đủ),
  // tôm 0 (bỏ trắng) từng báo "Nước uống thiếu hụt".
  const skewed = alloc(12, 8, 0);
  assert.ok(
    skewed.detail.includes('Nước ngọt bổ sung cho ao tôm không được cấp phần nào'),
    `hậu quả phải nêu nhóm bị bỏ trắng thật: "${skewed.detail}"`
  );
  assert.ok(
    !skewed.detail.includes('Nước uống và sinh hoạt thiếu') &&
      !skewed.detail.includes('Nước uống thiếu hụt'),
    `không được báo nước uống thiếu khi đã cấp dư: "${skewed.detail}"`
  );
  assert.ok(
    skewed.detail.includes('Nước uống và sinh hoạt được cấp nhiều hơn mức cần'),
    `phải nêu nhóm cấp dư thật: "${skewed.detail}"`
  );
  assert.equal(skewed.level, 'bad');

  // Bỏ trắng nước uống thật thì mới được báo thiếu nước uống.
  const noDrink = alloc(0, 12, 8);
  assert.ok(
    noDrink.detail.includes('Nước uống và sinh hoạt không được cấp phần nào'),
    `bỏ trắng uống phải nêu đúng nhóm: "${noDrink.detail}"`
  );

  // Uống/lúa đúng mức, tôm bỏ trắng: không nhóm đủ nào bị báo thiếu.
  const noShrimp = alloc(7, 8, 0);
  assert.ok(noShrimp.detail.includes('ao tôm không được cấp phần nào'));
  assert.ok(!noShrimp.detail.includes('Nước uống và sinh hoạt thiếu'), noShrimp.detail);
  assert.ok(!noShrimp.detail.includes('Nước cho ruộng lúa thiếu'), noShrimp.detail);

  // Thiếu một phần (uống 5/7) được nêu là thiếu một phần, không phải
  // thiếu hụt rõ/bỏ trắng.
  const mild = alloc(5, 8, 5);
  assert.ok(
    mild.detail.includes('Nước uống và sinh hoạt còn thiếu một phần'),
    `thiếu nhẹ phải nêu đúng mức: "${mild.detail}"`
  );

  // Đúng mức cần mô phỏng: chất lượng tối đa, hậu quả tốt tĩnh, không
  // câu thiếu/dư nào.
  const ideal = alloc(7, 8, 5);
  assert.equal(ideal.quality, 1);
  assert.equal(ideal.detail, lesson.mechanic.consequenceGood);

  // Không cấp gì: cả ba nhóm đều bị nêu không được cấp.
  const empty = alloc(0, 0, 0);
  for (const label of ['Nước uống và sinh hoạt', 'Nước cho ruộng lúa', 'ao tôm']) {
    assert.ok(empty.detail.includes(label), `phân bổ trống phải nêu ${label}: "${empty.detail}"`);
  }
  assert.equal(empty.quality, 0);
});

test('0.3.8+0.3.9 ct-xam-nhap-man: đóng cống 0% bị trần quality dưới ngưỡng sao, hậu quả khớp lựa chọn', () => {
  const lesson = GAME_LESSONS.find((l) => l.id === 'ct-xam-nhap-man');
  assert.ok(lesson, 'ct-xam-nhap-man exists');
  const outcome = (doMo: number, thoiDiem = 100) =>
    evaluateMechanic(lesson, {
      sliders: { 'do-mo-cong': doMo, 'thoi-diem-lay-nuoc': thoiDiem },
    });
  const gate = (doMo: number, thoiDiem = 100) => outcome(doMo, thoiDiem).quality;

  // Đóng kín hoàn toàn khi nước mặn: bị trừ vì cản tiêu nước/trao đổi,
  // không còn 1,0 như khoảng lý tưởng [0,25] cũ.
  assert.ok(gate(0) < 1, `đóng cống 0% quality ${gate(0)} phải < 1`);
  assert.ok(gate(0) < gate(15), 'khép gần kín phải tốt hơn đóng kín hoàn toàn');
  // 0.3.9 mục 3: 0% từng đạt quality 0,833 (good, qua cổng huy hiệu
  // >= 0,75) — nay bị trần 0,44, dưới ngưỡng 0,45 của engine (0 sao,
  // không huy hiệu; khóa ở engine.test), level bad.
  assert.ok(gate(0) <= 0.44, `đóng cống 0% quality ${gate(0)} phải <= trần 0,44`);
  assert.ok(gate(0) < 0.45, `đóng cống 0% quality ${gate(0)} phải < ngưỡng 1 sao 0,45`);
  assert.equal(outcome(0).level, 'bad');
  // Hậu quả sinh theo lựa chọn đóng kín thật: nêu rõ đóng kín 0%, mặn
  // đã vào kênh/ruộng phía trong không được tiêu/rửa, bể trữ hụt —
  // không còn consequenceGood mô tả khép gần kín.
  const closed = outcome(0);
  assert.ok(closed.detail.includes('đóng kín hoàn toàn cửa cống (0%)'), closed.detail);
  assert.ok(closed.detail.includes('mặn đã vào kênh và ruộng'), closed.detail);
  assert.ok(closed.detail.includes('bể trữ không được bổ sung'), closed.detail);
  assert.notEqual(closed.detail, lesson.mechanic.consequenceGood);
  assert.ok(!closed.detail.includes('khép gần kín (không đóng kín'), closed.detail);
  // Khép gần kín trong khoảng lý tưởng mô phỏng [5,25] vẫn đạt tối đa
  // khi canh đúng thời điểm lấy nước ngọt, hậu quả tốt như cũ.
  assert.equal(gate(5), 1);
  assert.equal(gate(15), 1);
  assert.equal(gate(25), 1);
  assert.equal(outcome(15).level, 'good');
  assert.equal(outcome(15).detail, lesson.mechanic.consequenceGood);
  // Nhưng đóng kín vẫn tốt hơn mở rộng đón nước mặn vào.
  assert.ok(gate(0) > gate(100), 'đóng kín vẫn phải tốt hơn mở rộng khi nước mặn');
  assert.ok(gate(100) < 0.45, `mở rộng khi mặn quality ${gate(100)} phải ở mức xấu`);
});

test('P1 T1-01: hậu quả thanh kéo theo thanh lệch thật, không câu tĩnh sai nguyên nhân', () => {
  const byId = (id: string) => {
    const l = GAME_LESSONS.find((x) => x.id === id);
    assert.ok(l, `${id} exists`);
    return l;
  };
  // ag-sut-lun bơm 0 (thiếu nước dùng) từng báo "mặt đất hạ nhanh".
  const sut = evaluateMechanic(byId('ag-sut-lun'), {
    sliders: { 'bom-nuoc-ngam': 0, 'tru-nuoc-mat-thay-bom': 100, 'tai-trong': 0 },
  });
  assert.ok(sut.detail.includes('Mức bơm nước ngầm'), sut.detail);
  assert.ok(sut.detail.includes('thấp hơn khoảng cân bằng'), sut.detail);
  assert.ok(!sut.detail.includes('hạ nhanh'), sut.detail);
  // Bơm quá mạnh thì mới nêu phía cao.
  const sutHigh = evaluateMechanic(byId('ag-sut-lun'), {
    sliders: { 'bom-nuoc-ngam': 100, 'tru-nuoc-mat-thay-bom': 100, 'tai-trong': 0 },
  });
  assert.ok(sutHigh.detail.includes('cao hơn khoảng cân bằng'), sutHigh.detail);
  // ct-xam đóng cống 0%: hậu quả khớp lựa chọn đóng kín thật, không
  // báo mặn tràn vào như mở rộng cống.
  const xam = evaluateMechanic(byId('ct-xam-nhap-man'), {
    sliders: { 'do-mo-cong': 0, 'thoi-diem-lay-nuoc': 100 },
  });
  assert.ok(xam.detail.includes('đóng kín hoàn toàn'), xam.detail);
  assert.ok(!xam.detail.includes('Nước mặn tràn vào'), xam.detail);
  // Mọi thanh trong khoảng cân bằng: hậu quả tốt tĩnh như cũ.
  const ideal = evaluateMechanic(byId('ag-sut-lun'), {
    sliders: { 'bom-nuoc-ngam': 30, 'tru-nuoc-mat-thay-bom': 80, 'tai-trong': 20 },
  });
  assert.equal(ideal.quality, 1);
  assert.equal(ideal.detail, byId('ag-sut-lun').mechanic.consequenceGood);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_LESSONS, lessonById, lessonsByProvince } from './gameData';
import type { GameLesson } from './gameTypes';

// Kiểm dữ liệu 10 bài theo hợp đồng: phân bổ 3/3/4 theo tỉnh, cấu trúc đủ,
// không chữ cấm khẳng định tuyệt đối/cảnh báo thật (P0-02).

const FORBIDDEN = ['an toàn tuyệt đối', 'cảnh báo thật', 'đường an toàn', 'vùng an toàn', 'đã báo thật', 'sơ tán theo game'];

function byProvince(provinceId: string): GameLesson[] {
  const source = lessonsByProvince as unknown;
  if (typeof source === 'function') {
    return (source as (id: string) => GameLesson[])(provinceId) ?? [];
  }
  if (source && typeof source === 'object') {
    return (source as Record<string, GameLesson[]>)[provinceId] ?? [];
  }
  return [];
}

function byId(id: string): GameLesson | undefined {
  const source = lessonById as unknown;
  if (typeof source === 'function') {
    return (source as (lessonId: string) => GameLesson | undefined)(id);
  }
  if (source && typeof source === 'object') {
    return (source as Record<string, GameLesson>)[id];
  }
  return undefined;
}

test('exactly 10 lessons, unique ids, province split 3/3/4', () => {
  assert.equal(GAME_LESSONS.length, 10);
  const ids = GAME_LESSONS.map((l) => l.id);
  assert.equal(new Set(ids).size, 10, `duplicate lesson ids: ${ids.join(',')}`);

  const counts = new Map<string, number>();
  for (const lesson of GAME_LESSONS) {
    counts.set(lesson.provinceId, (counts.get(lesson.provinceId) ?? 0) + 1);
  }
  assert.equal(counts.size, 3, `expected 3 provinces, got ${[...counts.keys()].join(',')}`);
  assert.deepEqual(
    [...counts.values()].sort((a, b) => a - b),
    [3, 3, 4],
    `province split must be 3/3/4, got ${JSON.stringify([...counts.entries()])}`
  );

  // lessonsByProvince / lessonById khớp với GAME_LESSONS.
  for (const [provinceId, count] of counts) {
    const list = byProvince(provinceId);
    assert.equal(list.length, count, `lessonsByProvince(${provinceId})`);
    assert.ok(list.every((l) => l.provinceId === provinceId));
  }
  for (const lesson of GAME_LESSONS) {
    assert.equal(byId(lesson.id)?.id, lesson.id, `lessonById(${lesson.id})`);
  }
});

test('each lesson: 6 hotspots with 3 signals, 3+3 options with valid correct id, duration 3-5', () => {
  for (const lesson of GAME_LESSONS) {
    assert.equal(lesson.hotspots.length, 6, `${lesson.id}: hotspots`);
    assert.equal(
      lesson.hotspots.filter((h) => h.isSignal).length,
      3,
      `${lesson.id}: exactly 3 signal hotspots`
    );
    assert.equal(
      new Set(lesson.hotspots.map((h) => h.id)).size,
      6,
      `${lesson.id}: hotspot ids unique`
    );
    for (const h of lesson.hotspots) {
      assert.ok(h.x >= 0 && h.x <= 100 && h.y >= 0 && h.y <= 100, `${lesson.id}/${h.id} coords`);
      assert.ok(h.label.trim().length > 0, `${lesson.id}/${h.id} label`);
    }

    for (const [name, question] of [
      ['predict', lesson.predict],
      ['actionMission', lesson.actionMission],
    ] as const) {
      assert.equal(question.options.length, 3, `${lesson.id}: ${name} options`);
      assert.ok(
        question.options.some((o) => o.id === question.correctOptionId),
        `${lesson.id}: ${name}.correctOptionId must be one of options`
      );
      assert.ok(question.prompt.trim().length > 0, `${lesson.id}: ${name} prompt`);
      assert.ok(question.why.trim().length > 0, `${lesson.id}: ${name} why`);
    }

    assert.ok(
      lesson.durationMin >= 3 && lesson.durationMin <= 5,
      `${lesson.id}: durationMin ${lesson.durationMin} outside 3-5`
    );
    assert.ok(lesson.title.trim() && lesson.lessonTitle.trim(), `${lesson.id}: titles`);
    assert.ok(lesson.intro.trim() && lesson.watchFor.trim(), `${lesson.id}: intro/watchFor`);
    assert.ok(lesson.learningObjectives.length >= 2, `${lesson.id}: learningObjectives`);
    assert.ok(lesson.badgeTitle.trim(), `${lesson.id}: badgeTitle`);
    assert.ok(lesson.explain.objectiveCauses.length >= 1, `${lesson.id}: objectiveCauses`);
    assert.ok(lesson.explain.subjectiveCauses.length >= 1, `${lesson.id}: subjectiveCauses`);
    assert.ok(lesson.explain.safetyActions.length >= 1, `${lesson.id}: safetyActions`);
    assert.ok(lesson.explain.simulationLimit.trim(), `${lesson.id}: simulationLimit`);
    assert.ok(lesson.sources.length >= 1, `${lesson.id}: at least 1 source`);
  }
});

test('10 distinct mechanic kinds, each with prompt/hint/consequences and mode payload', () => {
  const kinds = GAME_LESSONS.map((l) => l.mechanic.kind);
  assert.equal(new Set(kinds).size, 10, `mechanic kinds must be 10 distinct: ${kinds.join(',')}`);

  for (const lesson of GAME_LESSONS) {
    const m = lesson.mechanic;
    assert.ok(m.prompt.trim() && m.hint.trim(), `${lesson.id}: mechanic prompt/hint`);
    for (const key of ['consequenceGood', 'consequenceMid', 'consequenceBad'] as const) {
      assert.ok(m[key]?.trim(), `${lesson.id}: mechanic.${key}`);
    }
    if (m.mode === 'choice') {
      assert.ok((m.choices?.length ?? 0) >= 2, `${lesson.id}: choices`);
      for (const c of m.choices ?? []) {
        assert.ok(c.quality >= 0 && c.quality <= 1, `${lesson.id}/${c.id} quality 0..1`);
      }
    } else if (m.mode === 'sliders') {
      assert.ok((m.sliders?.length ?? 0) >= 1, `${lesson.id}: sliders`);
      for (const s of m.sliders ?? []) {
        assert.ok(m.idealRanges?.[s.id], `${lesson.id}/${s.id} idealRange`);
      }
    } else if (m.mode === 'allocation') {
      assert.ok((m.allocations?.length ?? 0) >= 2, `${lesson.id}: allocations`);
      assert.ok((m.budget ?? 0) > 0, `${lesson.id}: budget > 0`);
      for (const a of m.allocations ?? []) {
        assert.ok(
          typeof m.idealAllocations?.[a.id] === 'number',
          `${lesson.id}/${a.id} idealAllocation`
        );
      }
    } else if (m.mode === 'placement') {
      assert.ok((m.placements?.length ?? 0) >= 2, `${lesson.id}: placements`);
      assert.ok((m.maxPlacements ?? 0) >= 1, `${lesson.id}: maxPlacements`);
      for (const p of m.placements ?? []) {
        assert.ok(p.quality >= 0 && p.quality <= 1, `${lesson.id}/${p.id} quality 0..1`);
      }
    } else {
      assert.fail(`${lesson.id}: unknown mechanic mode ${String(m.mode)}`);
    }
  }
});

test('no forbidden absolute-safety / real-warning copy in lesson data (P0-02)', () => {
  for (const lesson of GAME_LESSONS) {
    const json = JSON.stringify(lesson).toLowerCase();
    for (const phrase of FORBIDDEN) {
      assert.ok(!json.includes(phrase), `${lesson.id}: forbidden copy "${phrase}"`);
    }
  }
});

test('subregion context and science distinctions from independent review (0.3.1)', () => {
  const required: Record<string, string[]> = {
    'ls-mua-lu': ['lũ quét', 'ngập úng'],
    'ls-sat-lo': ['không lại gần đo', 'đa yếu tố'],
    'ls-bang-gia': ['trung bình ngày dưới 13°C', 'không phải muối', 'than trong phòng kín'],
    'ct-ngap-do-thi': ['trung tâm cũ', '01/7/2025', 'không chống được điện'],
    'ct-sat-bo-song': ['trung tâm cũ', '01/7/2025', 'không gán một nguyên nhân duy nhất'],
    'ct-xam-nhap-man': ['Sóc Trăng cũ', 'mặn trong kênh', 'không phải ngưỡng an toàn chung'],
    'ag-sat-bo-bien': ['Kiên Giang cũ', 'không phải toàn tỉnh'],
    'ag-sut-lun': ['Kiên Giang cũ', 'không làm mặt đất nâng lại'],
    'ag-han-man': ['Kiên Giang cũ', 'hạn khí tượng', 'hạn thủy văn'],
    'ag-ngap-trieu-mua': ['Tứ giác Long Xuyên', 'không cộng tuyến tính', 'không phải ngưỡng ngập'],
  };
  for (const lesson of GAME_LESSONS) {
    const json = JSON.stringify(lesson);
    for (const marker of required[lesson.id] ?? []) {
      assert.ok(json.includes(marker), `${lesson.id}: missing context marker "${marker}"`);
    }
    assert.ok(
      lesson.sources.every((source) => source.verified === false),
      `${lesson.id}: sources stay unverified until original links are checked`
    );
  }
});

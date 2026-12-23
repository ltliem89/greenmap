import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GREENMAP_DATASET,
  LOCAL_ASSIGNMENTS,
  LOCKED_PROVINCES,
  OPEN_PROVINCES,
  SAFE_LANDMARKS,
  getProvinceZones,
  getSimStartPoint,
  isZoneActive,
  validateRiskZone,
} from './greenmapData';
import { IMAGE_MANIFEST, IMAGE_MANIFEST_BY_ID } from './imageManifest';
import { WORD_BUDGETS, countWords, LANDMARK_NAME_STANDARD } from '../lib/copyAndBudget';
import { distanceToZoneEdge } from '../lib/geo';

test('Dataset has 34 provinces (3 open, 31 locked) and 6 valid simulated zones', () => {
  assert.equal(GREENMAP_DATASET.provinces.length, 34);
  assert.equal(OPEN_PROVINCES.length, 3);
  assert.equal(LOCKED_PROVINCES.length, 31);
  assert.equal(GREENMAP_DATASET.riskZones.length, 6);

  for (const z of GREENMAP_DATASET.riskZones) {
    const errs = validateRiskZone(z, GREENMAP_DATASET.provinces);
    assert.deepEqual(errs, [], `zone ${z.id} failed validation: ${errs.join(', ')}`);
  }

  for (const p of LOCKED_PROVINCES) {
    assert.equal(p.center, undefined);
    assert.equal(p.bounds, undefined);
  }
});

test('validateRiskZone rejects missing source, invalid coords, non-simulation without reviewer, and privacy keys', () => {
  const sample = GREENMAP_DATASET.riskZones[0];
  assert.ok(validateRiskZone({ ...sample, source: '' }, GREENMAP_DATASET.provinces).length > 0);
  assert.ok(validateRiskZone({ ...sample, level: 3 }, GREENMAP_DATASET.provinces).length > 0);
  assert.ok(validateRiskZone({ ...sample, isSimulation: false, reviewer: null }, GREENMAP_DATASET.provinces).length > 0);
  assert.ok(
    validateRiskZone({ ...sample, geometry: { kind: 'circle', center: [106.62, 21.95], radiusM: 1200 } }, GREENMAP_DATASET.provinces).length > 0
  );
  assert.ok(
    validateRiskZone({ ...sample, phone: '0900000000' } as typeof sample, GREENMAP_DATASET.provinces).length > 0
  );
});

test('Expired zone turns inactive fail-closed', () => {
  const z = GREENMAP_DATASET.riskZones[0];
  assert.equal(isZoneActive(z, Date.parse('2026-12-23T12:00:00+07:00')), true);
  assert.equal(isZoneActive(z, Date.parse('2027-01-01T00:00:00+07:00')), false);
});

test('Simulation start point sits ~2.4 km from first zone edge for every open province', () => {
  for (const p of OPEN_PROVINCES) {
    const start = getSimStartPoint(p.id);
    assert.ok(start);
    const { hazardZones } = getProvinceZones(p.id, Date.parse('2026-12-23T12:00:00+07:00'));
    assert.equal(hazardZones.length, 2);
    const edge = distanceToZoneEdge({ lat: start.lat, lng: start.lng }, hazardZones[0]);
    assert.ok(Math.abs(edge.distanceM - 2400) <= 25, `${p.id}: expected ~2400m, got ${edge.distanceM}`);
  }
});

test('All safe landmarks use unified standard name "Điểm tập kết minh họa"', () => {
  assert.equal(SAFE_LANDMARKS.length, 9);
  for (const lm of SAFE_LANDMARKS) {
    assert.equal(lm.name, LANDMARK_NAME_STANDARD, `${lm.id}: unexpected name "${lm.name}"`);
    assert.equal(lm.isSimulation, true);
  }
});

test('Image manifest is complete, word-budgeted, and public/assets/aistudio is clean', () => {
  const aistudioDir = path.resolve(process.cwd(), 'public/assets/aistudio');
  const hasLeftovers = fs.existsSync(aistudioDir) && fs.readdirSync(aistudioDir).length > 0;
  assert.equal(hasLeftovers, false, 'public/assets/aistudio/ must be removed from deploy');

  assert.ok(IMAGE_MANIFEST.length >= 19, `expected >= 19 manifest entries, got ${IMAGE_MANIFEST.length}`);
  for (const entry of IMAGE_MANIFEST) {
    assert.equal(entry.kind, 'minh-hoa');
    assert.ok(countWords(entry.caption) <= WORD_BUDGETS.captionMaxWords, `${entry.id}: caption too long (${countWords(entry.caption)}w)`);
    assert.ok(countWords(entry.alt) <= WORD_BUDGETS.altMaxWords, `${entry.id}: alt too long (${countWords(entry.alt)}w)`);
  }
});

test('All 12 gamified scenarios have balanced lengths (longest & shortest ties included), exact 3/3/3/3 positions, and manifest art', () => {
  assert.equal(LOCAL_ASSIGNMENTS.length, 3);
  let totalQuestions = 0;
  let visualLongestOrTie = 0;
  let visualShortestOrTie = 0;
  let visualSecondShortest = 0;
  let whyLongestOrTie = 0;
  let whyShortestOrTie = 0;
  let whySecondShortest = 0;
  const artKindStats = new Map<string, { total: number; correct: number }>();
  const actionPos = [0, 0, 0, 0];
  const whyPos = [0, 0, 0, 0];
  const artReuse = new Map<string, number>();

  for (const a of LOCAL_ASSIGNMENTS) {
    assert.ok(a.sgkAnchor && a.sgkAnchor.length > 10, `${a.id}: missing sgkAnchor`);
    assert.ok(a.learningObjectives && a.learningObjectives.length >= 2, `${a.id}: missing learningObjectives`);
    assert.equal(a.questions.length, 4, `${a.id}: expected 4 stages`);

    for (const q of a.questions) {
      totalQuestions += 1;
      assert.equal(q.visualOptions.length, 4, `${q.id}: expected 4 visual options`);
      assert.equal(q.whyOptions.length, 4, `${q.id}: expected 4 why options`);
      assert.ok(q.clueChips && q.clueChips.length >= 2, `${q.id}: expected clueChips`);
      assert.ok(q.sceneArtId && IMAGE_MANIFEST_BY_ID[q.sceneArtId], `${q.id}: sceneArtId missing from IMAGE_MANIFEST`);
      assert.ok(q.visualOptions.every((o) => !o.imageUrl), `${q.id}: must not reference unverified photo imageUrl`);

      const uses = (artReuse.get(q.sceneArtId!) ?? 0) + 1;
      artReuse.set(q.sceneArtId!, uses);
      assert.ok(uses <= 2, `artId ${q.sceneArtId} reused ${uses} times (max 2)`);

      assert.ok(q.whyExplain && countWords(q.whyExplain) <= WORD_BUDGETS.whyExplainMaxWords, `${q.id}: whyExplain > 12w`);
      assert.ok(q.doNow && countWords(q.doNow) <= WORD_BUDGETS.doNowMaxWords, `${q.id}: doNow > 8w`);

      const vLens = q.visualOptions.map((o) => o.label.trim().length);
      if (vLens[q.correctIndex] === Math.max(...vLens)) visualLongestOrTie += 1;
      if (vLens[q.correctIndex] === Math.min(...vLens)) visualShortestOrTie += 1;
      if (vLens[q.correctIndex] === [...vLens].sort((x, y) => x - y)[1]) visualSecondShortest += 1;

      const wLens = q.whyOptions.map((w) => w.trim().length);
      if (wLens[q.correctWhyIndex] === Math.max(...wLens)) whyLongestOrTie += 1;
      if (wLens[q.correctWhyIndex] === Math.min(...wLens)) whyShortestOrTie += 1;
      // VIỆC 1: đáp án đúng không được là "ngắn thứ nhì" theo mẹo (trước sửa: 12/12).
      if (wLens[q.correctWhyIndex] === [...wLens].sort((x, y) => x - y)[1]) whySecondShortest += 1;

      q.visualOptions.forEach((o, i) => {
        const stat = artKindStats.get(o.artKind) ?? { total: 0, correct: 0 };
        stat.total += 1;
        if (i === q.correctIndex) stat.correct += 1;
        artKindStats.set(o.artKind, stat);
      });

      actionPos[q.correctIndex] += 1;
      whyPos[q.correctWhyIndex] += 1;
    }
  }

  assert.equal(totalQuestions, 12);
  assert.ok(visualLongestOrTie <= 3, `visualOptions longest-including-ties too high: ${visualLongestOrTie}/12`);
  assert.ok(visualShortestOrTie <= 3, `visualOptions shortest-including-ties too high: ${visualShortestOrTie}/12`);
  assert.ok(whyLongestOrTie <= 3, `whyOptions longest-including-ties too high: ${whyLongestOrTie}/12`);
  assert.ok(whyShortestOrTie <= 3, `whyOptions shortest-including-ties too high: ${whyShortestOrTie}/12`);
  assert.ok(whySecondShortest <= 6, `whyOptions second-shortest too high: ${whySecondShortest}/12 (max 6)`);
  assert.ok(visualSecondShortest <= 6, `visualOptions second-shortest too high: ${visualSecondShortest}/12 (max 6)`);

  // VIỆC 1: icon/loại hình thẻ không đúng tuyệt đối theo một mẫu — không loại
  // hình nào xuất hiện >=2 lần mà luôn là đáp án đúng (trước sửa bypass/monitor
  // đúng 3/3, shelter 2/2). Loại hình vẽ chính hành động xấu (danger/split...)
  // luôn sai là nội dung dạy, không phải mẹo chọn thẻ đúng.
  let mixedKinds = 0;
  for (const [kind, stat] of artKindStats) {
    if (stat.total >= 2) {
      assert.ok(stat.correct < stat.total, `artKind ${kind} is always correct (${stat.correct}/${stat.total}) — icon leak`);
    }
    if (stat.correct > 0 && stat.correct < stat.total) mixedKinds += 1;
  }
  assert.ok(mixedKinds >= 4, `expected >=4 artKinds appearing both correct and wrong, got ${mixedKinds}`);
  assert.deepEqual(actionPos, [3, 3, 3, 3], `action answer positions not 3/3/3/3: ${actionPos.join(',')}`);
  assert.deepEqual(whyPos, [3, 3, 3, 3], `why answer positions not 3/3/3/3: ${whyPos.join(',')}`);
});



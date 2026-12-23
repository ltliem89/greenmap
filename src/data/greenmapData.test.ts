import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GREENMAP_DATASET,
  LOCAL_ASSIGNMENTS,
  LOCKED_PROVINCES,
  OPEN_PROVINCES,
  getProvinceZones,
  getSimStartPoint,
  isZoneActive,
  validateRiskZone,
} from './greenmapData';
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

test('All 12 gamified scenarios have balanced options, distributed answers, SGK anchors, and cost tags', () => {
  assert.equal(LOCAL_ASSIGNMENTS.length, 3);
  let totalQuestions = 0;
  let longestCorrectCount = 0;
  const posCounts = [0, 0, 0, 0];

  for (const a of LOCAL_ASSIGNMENTS) {
    assert.ok(a.sgkAnchor && a.sgkAnchor.length > 10, `${a.id}: missing sgkAnchor`);
    assert.ok(a.learningObjectives && a.learningObjectives.length >= 2, `${a.id}: missing learningObjectives`);
    assert.equal(a.questions.length, 4, `${a.id}: expected 4 stages`);

    for (const q of a.questions) {
      totalQuestions += 1;
      assert.equal(q.visualOptions.length, 4, `${q.id}: expected 4 visual options`);
      assert.equal(q.whyOptions.length, 4, `${q.id}: expected 4 why options`);
      assert.ok(q.visualOptions.every((o) => o.costTag && o.costTag.length > 3), `${q.id}: every option needs costTag`);
      assert.ok(q.sceneImageUrl && q.sceneImageUrl.startsWith('/src/assets/images/'), `${q.id}: missing scene illustration`);

      const lens = q.visualOptions.map((o) => o.label.trim().length);
      const maxLen = Math.max(...lens);
      const minLen = Math.min(...lens);
      assert.ok(maxLen / Math.max(1, minLen) <= 1.8, `${q.id}: option lengths skewed (${minLen}..${maxLen})`);
      if (lens[q.correctIndex] === maxLen && lens.filter((l) => l === maxLen).length === 1) {
        longestCorrectCount += 1;
      }
      posCounts[q.correctIndex] += 1;
    }
  }

  assert.equal(totalQuestions, 12);
  assert.ok(longestCorrectCount <= Math.ceil(totalQuestions * 0.35), `Too many longest-correct options: ${longestCorrectCount}/${totalQuestions}`);
  assert.ok(posCounts.every((c) => c >= 1), `Answer positions unbalanced: ${posCounts.join(',')}`);
});


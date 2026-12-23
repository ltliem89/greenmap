import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSimulatedRainState,
  computeSlipRisk,
  evaluateRainAlert,
  findNearestSafeLandmarks,
  scoreAssignment,
} from './weatherAndRisk';
import { getProvinceAssignments, getProvinceSafeLandmarks } from '../data/greenmapData';

test('evaluateRainAlert detects clear, nearby rain, local rain, and heavy local rain', () => {
  const dryNearby = [
    { label: 'Bắc', directionLabel: 'Bắc', lat: 10.1, lng: 105.7, rainMmH: 0, weatherCode: 0, distanceKm: 14 },
  ];
  assert.equal(evaluateRainAlert(0, dryNearby, 'simulated').level, 'CLEAR');

  const wetNearby = [
    { label: 'Bắc', directionLabel: 'Bắc', lat: 10.1, lng: 105.7, rainMmH: 4.5, weatherCode: 61, distanceKm: 14 },
  ];
  const nearbyRes = evaluateRainAlert(0, wetNearby, 'simulated');
  assert.equal(nearbyRes.level, 'NEARBY_RAIN');
  assert.equal(nearbyRes.nearbyDirection, 'Bắc');

  assert.equal(evaluateRainAlert(2.5, dryNearby, 'simulated').level, 'LOCAL_RAIN');
  assert.equal(evaluateRainAlert(9.2, wetNearby, 'simulated').level, 'HEAVY_LOCAL_RAIN');
});

test('buildSimulatedRainState generates deterministic nearby points', () => {
  const st = buildSimulatedRainState('sim-nearby-rain', { lat: 10.03, lng: 105.78 });
  assert.equal(st.level, 'NEARBY_RAIN');
  assert.equal(st.nearbyPoints.length, 4);
  assert.ok(st.nearbyMaxMmH > 0);
});

test('computeSlipRisk escalates from LOW to CRITICAL with heavy rain, slope, shake, and proximity', () => {
  const low = computeSlipRisk({
    baseRisk: 0.2,
    rainLevel: 'CLEAR',
    slopeDeg: 2,
    accelerationPeak: 0,
    distanceToZoneM: 3000,
    insideZone: false,
  });
  assert.equal(low.level, 'LOW');

  const critical = computeSlipRisk({
    baseRisk: 0.8,
    rainLevel: 'HEAVY_LOCAL_RAIN',
    slopeDeg: 28,
    accelerationPeak: 5.5,
    distanceToZoneM: 200,
    insideZone: false,
  });
  assert.equal(critical.level, 'CRITICAL');
  assert.ok(critical.score >= 75);
  assert.ok(critical.reasons.length >= 3);
});

test('findNearestSafeLandmarks ranks local backup sites by distance', () => {
  const lms = getProvinceSafeLandmarks('an-giang');
  assert.ok(lms.length >= 3);
  const ranked = findNearestSafeLandmarks({ lat: 10.642, lng: 105.031 }, lms);
  assert.equal(ranked[0].landmark.id, 'safe-ag-1');
  assert.ok(ranked[0].distanceM < 5);
  assert.ok(ranked[1].distanceM > ranked[0].distanceM);
});

test('scoreAssignment computes accurate score and pass threshold for province assignments', () => {
  const [ls] = getProvinceAssignments('lang-son');
  assert.ok(ls);
  const answers = ls.questions.map((q) => q.correctIndex);
  const full = scoreAssignment(ls.questions, answers);
  assert.equal(full.allAnswered, true);
  assert.equal(full.score, ls.questions.length);
  assert.equal(full.passed, true);

  const partial = scoreAssignment(ls.questions, [0, null, 0]);
  assert.equal(partial.allAnswered, false);
});

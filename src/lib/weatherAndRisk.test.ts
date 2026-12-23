import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAIN_STALE_MS,
  buildShuffledOrder,
  buildSimulatedRainState,
  computeSlipRisk,
  createStaleRainState,
  createUnknownRainState,
  evaluateRainAlert,
  fetchLiveRainStatus,
  findNearestSafeLandmarks,
  scoreAssignment,
  snapToRainGrid,
  validateContentHonesty,
} from './weatherAndRisk';
import { LOCAL_ASSIGNMENTS, SAFE_LANDMARKS, getProvinceSafeLandmarks } from '../data/greenmapData';

test('snapToRainGrid rounds coordinates to coarse 0.05° cells with 2 decimals', () => {
  const s1 = snapToRainGrid(21.8534, 106.7639);
  assert.equal(s1.latStr, '21.85');
  assert.equal(s1.lngStr, '106.75');

  const s2 = snapToRainGrid(10.0321, 105.7842);
  assert.equal(s2.latStr, '10.05');
  assert.equal(s2.lngStr, '105.80');
});

test('fetchLiveRainStatus sends only snapped grid coordinates and throws fail-closed on errors', async () => {
  const origFetch = globalThis.fetch;
  let capturedUrl = '';

  globalThis.fetch = (async (input: string | URL | Request) => {
    capturedUrl = String(input);
    return new Response(
      JSON.stringify([
        { current: { rain: 0, precipitation: 0, temperature_2m: 28, weather_code: 1 } },
        { current: { rain: 1.5, precipitation: 1.5, weather_code: 61 } },
        { current: { rain: 0, precipitation: 0, weather_code: 0 } },
        { current: { rain: 0, precipitation: 0, weather_code: 0 } },
        { current: { rain: 0, precipitation: 0, weather_code: 0 } },
      ]),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const res = await fetchLiveRainStatus({ lat: 21.8534, lng: 106.7639 }, undefined, 'tâm tỉnh Lạng Sơn');
    assert.ok(!capturedUrl.includes('21.853'), `URL leaked exact lat: ${capturedUrl}`);
    assert.ok(!capturedUrl.includes('106.763'), `URL leaked exact lng: ${capturedUrl}`);
    assert.ok(capturedUrl.includes('21.85'), 'URL must include snapped lat');
    assert.ok(capturedUrl.includes('106.75'), 'URL must include snapped lng');
    assert.equal(res.level, 'NEARBY_RAIN');
    assert.equal(res.source, 'live');

    // HTTP 500 must throw (never fabricate 5.6 mm/h)
    globalThis.fetch = (async () => new Response('fail', { status: 500 })) as typeof fetch;
    await assert.rejects(() => fetchLiveRainStatus({ lat: 21.85, lng: 106.75 }));

    // Invalid/missing rain fields must throw
    globalThis.fetch = (async () =>
      new Response(JSON.stringify([{ current: {} }]), { status: 200 })) as typeof fetch;
    await assert.rejects(() => fetchLiveRainStatus({ lat: 21.85, lng: 106.75 }));
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('evaluateRainAlert is fail-closed for unavailable, null, or stale (>30m) data', () => {
  const unk = createUnknownRainState('tâm tỉnh');
  assert.equal(unk.level, 'UNKNOWN');
  assert.equal(unk.source, 'unavailable');
  assert.equal(unk.localRainMmH, null);
  assert.equal(unk.nearbyMaxMmH, null);

  const staleTs = Date.now() - (RAIN_STALE_MS + 60_000);
  const stale = createStaleRainState('tâm tỉnh', staleTs);
  assert.equal(stale.level, 'UNKNOWN');
  assert.equal(stale.localRainMmH, null);

  const evalStale = evaluateRainAlert(2.0, [], 'live', 27, staleTs, 'tâm tỉnh');
  assert.equal(evalStale.level, 'UNKNOWN');
  assert.equal(evalStale.source, 'unavailable');

  const evalNull = evaluateRainAlert(null, [], 'live', null, Date.now(), 'tâm tỉnh');
  assert.equal(evalNull.level, 'UNKNOWN');

  const sim = buildSimulatedRainState('sim-nearby-rain', { lat: 21.85, lng: 106.76 });
  assert.equal(sim.source, 'simulated');
  assert.equal(sim.level, 'NEARBY_RAIN');
});

test('computeSlipRisk handles UNKNOWN rain honestly without throwing', () => {
  const unknownRain = computeSlipRisk({
    baseRisk: 0.4,
    rainLevel: 'UNKNOWN',
    slopeDeg: 5,
    accelerationPeak: 0,
    distanceToZoneM: 2000,
    insideZone: false,
  });
  assert.ok(unknownRain.reasons.some((r) => r.includes('Chưa đủ dữ liệu mưa')));

  const critical = computeSlipRisk({
    baseRisk: 0.85,
    rainLevel: 'HEAVY_LOCAL_RAIN',
    slopeDeg: 30,
    accelerationPeak: 5.5,
    distanceToZoneM: 0,
    insideZone: true,
  });
  assert.equal(critical.level, 'CRITICAL');
});

test('scoreAssignment awards 100 pts for both tiers, 50 pts for action only, and computes stars', () => {
  const q = LOCAL_ASSIGNMENTS[0].questions;
  const bothRight = scoreAssignment(
    q,
    q.map((item) => item.correctIndex),
    q.map((item) => item.correctWhyIndex)
  );
  assert.equal(bothRight.points, 400);
  assert.equal(bothRight.stars, 3);
  assert.equal(bothRight.whyCorrectCount, 4);

  const actionOnly = scoreAssignment(
    q,
    q.map((item) => item.correctIndex),
    q.map((item) => (item.correctWhyIndex + 1) % 4)
  );
  assert.equal(actionOnly.points, 200);
  assert.equal(actionOnly.score, 4);
  assert.equal(actionOnly.stars, 1);
  assert.equal(actionOnly.whyCorrectCount, 0);

  const orderA = buildShuffledOrder(4, 1);
  const orderB = buildShuffledOrder(4, 9);
  assert.deepEqual([...orderA].sort(), [0, 1, 2, 3]);
  assert.deepEqual([...orderB].sort(), [0, 1, 2, 3]);
});

test('findNearestSafeLandmarks sorts illustrative landmarks by distance', () => {
  const ls = getProvinceSafeLandmarks('lang-son');
  assert.equal(ls.length, 3);
  const ranked = findNearestSafeLandmarks({ lat: 21.97, lng: 106.6 }, ls);
  assert.equal(ranked[0].landmark.id, 'safe-ls-1');
  assert.ok(ranked[0].distanceM < ranked[1].distanceM);
});

test('validateContentHonesty passes on current dataset and catches unsourced claims', () => {
  const errs = validateContentHonesty(LOCAL_ASSIGNMENTS, SAFE_LANDMARKS);
  assert.deepEqual(errs, [], `Honesty validator failed:\n${errs.join('\n')}`);

  // Injecting unsourced digit/date without sourcePacket must fail
  const bad = [
    {
      ...LOCAL_ASSIGNMENTS[0],
      realEventNote: 'Ngập trên 3.000 nhà trong đợt bão tháng 8/2026.',
      sourcePacket: undefined,
    },
  ];
  assert.ok(validateContentHonesty(bad, SAFE_LANDMARKS).length > 0);
});

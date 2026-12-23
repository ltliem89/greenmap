import test from 'node:test';
import assert from 'node:assert/strict';
import {
  angleDiffDeg,
  bearingDeg,
  destinationPoint,
  distanceToZoneEdge,
  haversineM,
  pointInPolygon,
} from './geo';
import type { HazardZone } from '../types';

test('UT-H1..H6: haversineM distance accuracy and fail-closed invalid input', () => {
  const a = { lat: 10, lng: 105 };
  assert.equal(haversineM(a, a), 0);

  const north = haversineM(a, { lat: 10.01, lng: 105 })!;
  assert.ok(Math.abs(north - 1112) <= 2, `expected ~1112m, got ${north}`);

  const east = haversineM(a, { lat: 10, lng: 105.01 })!;
  assert.ok(Math.abs(east - 1095) <= 2, `expected ~1095m, got ${east}`);
  assert.ok(east < north);

  const diag = haversineM(a, { lat: 10.01, lng: 105.01 })!;
  assert.ok(Math.abs(diag - 1561) <= 2, `expected ~1561m, got ${diag}`);
  assert.equal(haversineM({ lat: 10.01, lng: 105.01 }, a), diag);

  // Invalid coords return null (never fake 0 m)
  assert.equal(haversineM(null, a), null);
  assert.equal(haversineM({ lat: NaN, lng: 105 }, a), null);
  assert.equal(haversineM({ lat: 95, lng: 105 }, a), null);
});

test('UT-B1..B7: bearingDeg cardinal directions, identical point null, angleDiffDeg wraparound', () => {
  const a = { lat: 10, lng: 105 };
  assert.ok(Math.abs(bearingDeg(a, { lat: 10.01, lng: 105 })! - 0) <= 0.5);
  assert.ok(Math.abs(bearingDeg(a, { lat: 10, lng: 105.01 })! - 90) <= 0.5);
  assert.ok(Math.abs(bearingDeg({ lat: 10.01, lng: 105 }, a)! - 180) <= 0.5);
  assert.ok(Math.abs(bearingDeg(a, { lat: 10, lng: 104.99 })! - 270) <= 0.5);

  const ne = bearingDeg(a, { lat: 10.01, lng: 105.01 })!;
  assert.ok(Math.abs(ne - 44.6) <= 0.5, `expected ~44.6 deg, got ${ne}`);

  assert.equal(bearingDeg(a, a), null);
  assert.equal(angleDiffDeg(350, 10), 20);
  assert.equal(angleDiffDeg(10, 350), 20);
  assert.equal(angleDiffDeg(0, 180), 180);
});

test('UT-D1..D5: distanceToZoneEdge for circle, polygon, and multiple zones', () => {
  const center = { lat: 10, lng: 105 };
  const circleZone: HazardZone = {
    id: 'C1',
    name: 'Test Circle (MÔ PHỎNG)',
    kind: 'circle',
    center,
    radiusM: 300,
    uncertaintyM: 0,
    isSimulation: true,
  };

  const outsidePt = destinationPoint(center, 0, 1800);
  const dOut = distanceToZoneEdge(outsidePt, circleZone);
  assert.equal(dOut.inside, false);
  assert.ok(Math.abs(dOut.distanceM - 1500) <= 2, `expected ~1500m, got ${dOut.distanceM}`);

  const edgePt = destinationPoint(center, 90, 300);
  const dEdge = distanceToZoneEdge(edgePt, circleZone);
  assert.equal(dEdge.distanceM, 0);

  const insidePt = destinationPoint(center, 180, 100);
  const dIn = distanceToZoneEdge(insidePt, circleZone);
  assert.equal(dIn.inside, true);
  assert.equal(dIn.distanceM, 0);

  const polyZone: HazardZone = {
    id: 'P1',
    name: 'Test Poly (MÔ PHỎNG)',
    kind: 'polygon',
    ring: [
      { lat: 10.0, lng: 105.0 },
      { lat: 10.0, lng: 105.02 },
      { lat: 10.02, lng: 105.02 },
      { lat: 10.02, lng: 105.0 },
    ],
    uncertaintyM: 0,
    isSimulation: true,
  };
  assert.equal(pointInPolygon({ lat: 10.01, lng: 105.01 }, polyZone.ring), true);
  const pIn = distanceToZoneEdge({ lat: 10.01, lng: 105.01 }, polyZone);
  assert.equal(pIn.inside, true);
  assert.equal(pIn.distanceM, 0);

  const pSouth = { lat: 9.9928, lng: 105.01 }; // ~800 m south of bottom edge
  const pOut = distanceToZoneEdge(pSouth, polyZone);
  assert.equal(pOut.inside, false);
  assert.ok(Math.abs(pOut.distanceM - 800) <= 20, `expected ~800m, got ${pOut.distanceM}`);
  assert.ok(Math.abs((pOut.bearingToEdgeDeg ?? -1) - 0) <= 1);
});

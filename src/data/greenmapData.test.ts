import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GREENMAP_DATASET,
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

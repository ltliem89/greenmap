import test from 'node:test';
import assert from 'node:assert/strict';
import { bearingDeg, destinationPoint, haversineM, isValidLatLng } from './geo';

test('haversineM: known distance and invalid input returns null', () => {
  const d = haversineM({ lat: 21.85, lng: 106.76 }, { lat: 21.86, lng: 106.76 });
  assert.ok(d !== null && Math.abs(d - 1112) < 5, `got ${d}`);
  assert.equal(haversineM(null, { lat: 21.85, lng: 106.76 }), null);
  assert.equal(haversineM({ lat: 999, lng: 0 }, { lat: 21.85, lng: 106.76 }), null);
});

test('bearingDeg and destinationPoint round-trip for rain grid points', () => {
  const a = { lat: 21.85, lng: 106.76 };
  const north = destinationPoint(a, 0, 14000);
  assert.ok(north.lat > a.lat);
  const b = bearingDeg(a, north);
  assert.ok(b !== null && (b < 1 || b > 359), `bearing ${b}`);
  assert.equal(bearingDeg(a, a), null);
  assert.equal(isValidLatLng(a), true);
  assert.equal(isValidLatLng({ lat: 91, lng: 0 }), false);
});

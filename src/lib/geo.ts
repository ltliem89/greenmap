import type { HazardZone, LatLng } from '../types';

export const R_EARTH_M = 6_371_008.8;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
export const norm360 = (d: number) => ((d % 360) + 360) % 360;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const isFiniteNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function isValidLatLng(p: LatLng | null | undefined): p is LatLng {
  return (
    !!p &&
    isFiniteNum(p.lat) &&
    isFiniteNum(p.lng) &&
    Math.abs(p.lat) <= 90 &&
    Math.abs(p.lng) <= 180
  );
}

/** Haversine distance in meters. Returns null for invalid coordinates (never fakes 0 m). */
export function haversineM(a: LatLng | null | undefined, b: LatLng | null | undefined): number | null {
  if (!isValidLatLng(a) || !isValidLatLng(b)) return null;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_EARTH_M * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Initial bearing from A to B in [0, 360), 0 = North, 90 = East. Returns null if identical/invalid. */
export function bearingDeg(a: LatLng | null | undefined, b: LatLng | null | undefined): number | null {
  if (!isValidLatLng(a) || !isValidLatLng(b)) return null;
  if (a.lat === b.lat && a.lng === b.lng) return null;
  const dLng = rad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(rad(b.lat));
  const x =
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLng);
  return norm360(deg(Math.atan2(y, x)));
}

export function destinationPoint(a: LatLng, bearing: number, distM: number): LatLng {
  const d = distM / R_EARTH_M;
  const t = rad(bearing);
  const p1 = rad(a.lat);
  const l1 = rad(a.lng);
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(t));
  const l2 =
    l1 + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { lat: deg(p2), lng: ((deg(l2) + 540) % 360) - 180 };
}

/** Smallest angular difference between two headings in [0, 180]. */
export function angleDiffDeg(a: number, b: number): number {
  const d = Math.abs(norm360(a) - norm360(b));
  return d > 180 ? 360 - d : d;
}

/** Ray-casting point-in-polygon check (ring does not need closing point repeated). */
export function pointInPolygon(pt: LatLng, ring: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].lng;
    const yi = ring[i].lat;
    const xj = ring[j].lng;
    const yj = ring[j].lat;
    if (yi > pt.lat !== yj > pt.lat && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export interface ZoneDistance {
  zone: HazardZone;
  distanceM: number;
  inside: boolean;
  nearestEdgePoint: LatLng | null;
  bearingToEdgeDeg: number | null;
}

/** Distance from point to the nearest EDGE of a circle or polygon zone (0 when inside). */
export function distanceToZoneEdge(pt: LatLng, zone: HazardZone): ZoneDistance {
  if (zone.kind === 'circle') {
    const centerDist = haversineM(pt, zone.center);
    if (centerDist === null) {
      return { zone, distanceM: Infinity, inside: false, nearestEdgePoint: null, bearingToEdgeDeg: null };
    }
    if (centerDist <= zone.radiusM + 1e-6) {
      return { zone, distanceM: 0, inside: true, nearestEdgePoint: null, bearingToEdgeDeg: null };
    }
    const radialBearing = bearingDeg(zone.center, pt) ?? 0;
    const edge = destinationPoint(zone.center, radialBearing, zone.radiusM);
    return {
      zone,
      distanceM: centerDist - zone.radiusM,
      inside: false,
      nearestEdgePoint: edge,
      bearingToEdgeDeg: bearingDeg(pt, edge),
    };
  }

  if (pointInPolygon(pt, zone.ring)) {
    return { zone, distanceM: 0, inside: true, nearestEdgePoint: null, bearingToEdgeDeg: null };
  }

  const cosLat = Math.cos(rad(pt.lat));
  const xy = zone.ring.map((p) => ({
    x: rad(p.lng - pt.lng) * cosLat * R_EARTH_M,
    y: rad(p.lat - pt.lat) * R_EARTH_M,
  }));

  let best = { d: Infinity, qx: 0, qy: 0 };
  for (let i = 0; i < xy.length; i++) {
    const a = xy[i];
    const b = xy[(i + 1) % xy.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : clamp(-(a.x * dx + a.y * dy) / len2, 0, 1);
    const qx = a.x + t * dx;
    const qy = a.y + t * dy;
    const d = Math.hypot(qx, qy);
    if (d < best.d) best = { d, qx, qy };
  }

  const nearest: LatLng = {
    lat: pt.lat + deg(best.qy / R_EARTH_M),
    lng: pt.lng + deg(best.qx / (cosLat * R_EARTH_M)),
  };
  return {
    zone,
    distanceM: best.d,
    inside: false,
    nearestEdgePoint: nearest,
    bearingToEdgeDeg: bearingDeg(pt, nearest),
  };
}

export function formatDistanceVi(distanceM: number | null, inside = false): string {
  if (inside) return 'Đang trong vùng (0 m)';
  if (distanceM === null || !Number.isFinite(distanceM)) return '— chưa đo được';
  if (distanceM < 1000) {
    const rounded = Math.round(distanceM / 10) * 10;
    return `${rounded} m`;
  }
  return `${(distanceM / 1000).toFixed(1).replace('.', ',')} km`;
}

export function formatSpeedVi(speedMps: number | null): string {
  if (speedMps === null || !Number.isFinite(speedMps)) return '—';
  const kmh = speedMps * 3.6;
  return `${kmh.toFixed(1).replace('.', ',')} km/h`;
}

export function formatEtaVi(etaSec: number | null): string {
  if (etaSec === null || !Number.isFinite(etaSec) || etaSec <= 0) return '—';
  if (etaSec < 60) return `~${Math.max(1, Math.round(etaSec))} giây (ước tính)`;
  const mins = etaSec / 60;
  return `~${mins.toFixed(1).replace('.', ',')} phút (ước tính)`;
}

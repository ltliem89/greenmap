import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { AlertLevel, LatLng } from '../types';

interface StudentMarkerProps {
  map: L.Map | null;
  pos: LatLng | null;
  accuracyM: number | null;
  headingDeg: number | null;
  source: 'gps' | 'simulation' | null;
  nearestEdgePoint: LatLng | null;
  level: AlertLevel;
}

const DOT_COLOR: Record<AlertLevel, string> = {
  OFF: '#475569',
  MONITOR: '#a16207',
  CAUTION_CLOSE: '#b45309',
  WARN: '#ea580c',
  STRONG: '#dc2626',
  DANGER_STOP: '#991b1b',
  UNKNOWN_GRAY: '#475569',
};

function buildStudentHtml(
  color: string,
  headingDeg: number | null,
  source: 'gps' | 'simulation' | null
): string {
  const badgeText = source === 'simulation' ? '◆ MÔ PHỎNG' : '◎ GPS';
  const arrowSvg =
    headingDeg !== null
      ? `<svg width="46" height="46" viewBox="0 0 46 46" style="position:absolute;top:-5px;left:-5px;transform:rotate(${headingDeg}deg);pointer-events:none;">
          <polygon points="23,1 28,12 18,12" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>
        </svg>`
      : '';

  return `<div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
    ${arrowSvg}
    <div style="width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 1px 5px rgba(15,23,42,0.45);"></div>
    <div style="position:absolute;top:36px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;font-weight:700;color:#0f172a;background:rgba(255,255,255,0.96);border:1px solid #334155;border-radius:4px;padding:1px 5px;box-shadow:0 1px 3px rgba(0,0,0,0.14);">${badgeText}</div>
  </div>`;
}

export function StudentMarker({
  map,
  pos,
  accuracyM,
  headingDeg,
  source,
  nearestEdgePoint,
  level,
}: StudentMarkerProps) {
  const markerRef = useRef<L.Marker | null>(null);
  const accCircleRef = useRef<L.Circle | null>(null);
  const edgeLineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!map) return;

    if (!pos) {
      markerRef.current?.remove();
      accCircleRef.current?.remove();
      edgeLineRef.current?.remove();
      markerRef.current = null;
      accCircleRef.current = null;
      edgeLineRef.current = null;
      return;
    }

    const latlng: L.LatLngExpression = [pos.lat, pos.lng];
    const color = DOT_COLOR[level];
    const icon = L.divIcon({
      className: 'student-div-icon',
      html: buildStudentHtml(color, headingDeg, source),
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    if (!markerRef.current) {
      markerRef.current = L.marker(latlng, { icon, zIndexOffset: 500 })
        .bindPopup(
          source === 'simulation'
            ? 'Vị trí học sinh <strong>MÔ PHỎNG</strong> — chỉ chạy trong RAM để minh họa luật cảnh báo.'
            : 'Vị trí <strong>GPS trên máy này</strong> — không lưu trữ và không gửi đi đâu.'
        )
        .addTo(map);
    } else {
      markerRef.current.setLatLng(latlng);
      markerRef.current.setIcon(icon);
    }

    const accRadius = accuracyM && accuracyM > 0 ? accuracyM : 0;
    if (accRadius > 0) {
      if (!accCircleRef.current) {
        accCircleRef.current = L.circle(latlng, {
          radius: accRadius,
          color: '#334155',
          weight: 1,
          dashArray: '3 4',
          fillColor: '#64748b',
          fillOpacity: 0.14,
          interactive: false,
        }).addTo(map);
      } else {
        accCircleRef.current.setLatLng(latlng).setRadius(accRadius);
      }
    } else {
      accCircleRef.current?.remove();
      accCircleRef.current = null;
    }

    // Distance line strictly to nearest edge point (illustration only, NOT a navigation route)
    if (nearestEdgePoint) {
      const lineCoords: L.LatLngExpression[] = [
        latlng,
        [nearestEdgePoint.lat, nearestEdgePoint.lng],
      ];
      if (!edgeLineRef.current) {
        edgeLineRef.current = L.polyline(lineCoords, {
          color,
          weight: 2,
          dashArray: '5 6',
          opacity: 0.85,
          interactive: false,
        }).addTo(map);
      } else {
        edgeLineRef.current.setLatLngs(lineCoords).setStyle({ color });
      }
    } else {
      edgeLineRef.current?.remove();
      edgeLineRef.current = null;
    }
  }, [map, pos, accuracyM, headingDeg, source, nearestEdgePoint, level]);

  useEffect(() => {
    return () => {
      markerRef.current?.remove();
      accCircleRef.current?.remove();
      edgeLineRef.current?.remove();
      markerRef.current = null;
      accCircleRef.current = null;
      edgeLineRef.current = null;
    };
  }, []);

  return null;
}

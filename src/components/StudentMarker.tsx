import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { STUDENT_DOT_HEX, VISUAL_TOKENS } from '../lib/visualTokens';
import type { AlertLevel, LatLng } from '../types';

interface StudentMarkerProps {
  map: L.Map | null;
  pos: LatLng | null;
  accuracyM: number | null;
  headingDeg: number | null;
  source: 'gps' | 'simulation' | null;
  nearestEdgePoint: LatLng | null;
  level: AlertLevel;
  /**
   * Vị trí đang hiện là fix usable cuối cùng, không phải vị trí hiện tại
   * (dữ liệu mới bị xám/mất GPS — xem CurrentFix trong useAlertEngine).
   * Khi stale: nhãn "VỊ TRÍ CŨ" + giờ của fix, viền đứt nét, không mũi
   * tên hướng (không gợi ý đang di chuyển live).
   */
  stale?: boolean;
  /** Thời điểm của fix đang hiện (ms epoch); null nếu chưa có fix. */
  timestampMs?: number | null;
}

function formatFixTime(timestampMs: number | null | undefined): string | null {
  if (timestampMs === null || timestampMs === undefined || !Number.isFinite(timestampMs)) {
    return null;
  }
  return new Date(timestampMs).toLocaleTimeString('vi-VN', { hour12: false });
}

function buildStudentHtml(
  haloColor: string,
  headingDeg: number | null,
  source: 'gps' | 'simulation' | null,
  stale: boolean,
  fixTime: string | null
): string {
  const sourceText = source === 'simulation' ? '◆ MÔ PHỎNG' : '◎ GPS';
  const badgeText = stale
    ? `◷ VỊ TRÍ CŨ${fixTime ? ` ${fixTime}` : ''} · ${sourceText}`
    : sourceText;
  const badgeStyle = stale
    ? 'color:#451a03;background:rgba(254,243,199,0.97);border:1.5px dashed #b45309;'
    : 'color:#0f172a;background:rgba(255,255,255,0.96);border:1px solid #334155;';
  const arrowSvg =
    !stale && headingDeg !== null
      ? `<svg width="50" height="50" viewBox="0 0 50 50" style="position:absolute;top:-3px;left:-3px;transform:rotate(${headingDeg}deg);pointer-events:none;">
          <polygon points="25,1 30,12 20,12" fill="${haloColor}" stroke="#ffffff" stroke-width="1.5"/>
        </svg>`
      : '';

  return `<div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
    ${arrowSvg}
    <div style="width:26px;height:26px;border-radius:9999px;background:rgba(255,255,255,0.92);border:3.5px ${stale ? 'dashed' : 'solid'} ${haloColor};opacity:${stale ? '0.75' : '1'};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,0.38);">
      <div style="width:12px;height:12px;border-radius:9999px;background:${stale ? '#94a3b8' : STUDENT_DOT_HEX};"></div>
    </div>
    <div style="position:absolute;top:45px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:12px;font-weight:700;${badgeStyle}border-radius:4px;padding:1px 6px;box-shadow:0 1px 3px rgba(0,0,0,0.14);">${badgeText}</div>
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
  stale = false,
  timestampMs = null,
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
    const color = VISUAL_TOKENS[level].studentHaloHex;
    const fixTime = formatFixTime(timestampMs);
    const icon = L.divIcon({
      className: 'student-div-icon',
      html: buildStudentHtml(color, headingDeg, source, stale, fixTime),
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });
    const sourcePopup =
      source === 'simulation'
        ? 'Vị trí học sinh <strong>MÔ PHỎNG</strong> — chỉ chạy trong RAM để minh họa luật cảnh báo.'
        : 'Vị trí <strong>GPS trên máy này</strong> — không lưu trữ và không gửi đi đâu.';
    const popupHtml = stale
      ? `<strong>Vị trí cũ</strong>${fixTime ? ` (fix lúc ${fixTime})` : ''} — dữ liệu mới chưa tin cậy nên điểm đứng yên tại fix cuối, không phải vị trí hiện tại. ${sourcePopup}`
      : sourcePopup;

    if (!markerRef.current) {
      markerRef.current = L.marker(latlng, { icon, zIndexOffset: 500 })
        .bindPopup(popupHtml)
        .addTo(map);
    } else {
      markerRef.current.setLatLng(latlng);
      markerRef.current.setIcon(icon);
      markerRef.current.setPopupContent(popupHtml);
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
  }, [map, pos, accuracyM, headingDeg, source, nearestEdgePoint, level, stale, timestampMs]);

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

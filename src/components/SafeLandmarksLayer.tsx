import { useEffect } from 'react';
import L from 'leaflet';
import type { RainAlertState, SafeLandmark, WeatherPointReading } from '../types';

interface SafeLandmarksLayerProps {
  map: L.Map | null;
  landmarks: SafeLandmark[];
  nearbyRainPoints: WeatherPointReading[];
  rainLevel: RainAlertState['level'];
}

const TYPE_EMOJI: Record<SafeLandmark['type'], string> = {
  school: '🏫',
  ubnd: '🏛',
  medical: '➕',
  shelter: '🏠',
  route: '🛣',
};

const TYPE_LABEL: Record<SafeLandmark['type'], string> = {
  school: 'Điểm trường (MINH HỌA)',
  ubnd: 'UBND tham khảo (MINH HỌA)',
  medical: 'Trạm y tế (MINH HỌA)',
  shelter: 'Nhà văn hóa (MINH HỌA)',
  route: 'Tuyến đường tham khảo (MINH HỌA)',
};

export function SafeLandmarksLayer({ map, landmarks, nearbyRainPoints, rainLevel }: SafeLandmarksLayerProps) {
  useEffect(() => {
    if (!map) return;
    const group = L.layerGroup().addTo(map);

    // Neutral dashed-border markers for illustrative backup landmarks (NO affirmative green pin!)
    for (const lm of landmarks) {
      const icon = L.divIcon({
        className: 'illustrative-landmark-icon',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:#f8fafc;color:#334155;border:2px dashed #475569;box-shadow:0 2px 6px rgba(15,23,42,0.25);font-size:14px;">${TYPE_EMOJI[lm.type]}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker(lm.coords, { icon }).addTo(group);
      marker.bindPopup(
        `<div style="font-family:Be Vietnam Pro,sans-serif;max-width:230px;line-height:1.45;">
          <strong style="color:#334155;">${lm.name}</strong><br/>
          <span style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">${TYPE_LABEL[lm.type]}</span>
          <p style="margin:6px 0 0;font-size:12px;color:#1e293b;">${lm.roleNote}</p>
        </div>`
      );
    }

    // Never render rain circles when weather state is UNKNOWN
    if (rainLevel !== 'UNKNOWN') {
      for (const pt of nearbyRainPoints) {
        if (pt.rainMmH < 0.2) continue;
        L.circle([pt.lat, pt.lng], {
          radius: 5500,
          color: '#0284c7',
          weight: 1.5,
          dashArray: '6 6',
          fillColor: '#38bdf8',
          fillOpacity: Math.min(0.24, 0.08 + pt.rainMmH * 0.015),
          interactive: true,
        })
          .bindTooltip(
            `Mưa theo mô hình (${pt.directionLabel}): ~${pt.rainMmH.toFixed(1).replace('.', ',')} mm/giờ`,
            { direction: 'top' }
          )
          .addTo(group);
      }
    }

    return () => {
      group.remove();
    };
  }, [map, landmarks, nearbyRainPoints, rainLevel]);

  return null;
}

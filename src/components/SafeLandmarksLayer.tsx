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
        html: `<div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;"><div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:#f8fafc;color:#334155;border:2px dashed #475569;box-shadow:0 2px 6px rgba(15,23,42,0.25);font-size:14px;">${TYPE_EMOJI[lm.type]}</div></div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const marker = L.marker(lm.coords, { icon }).addTo(group);
      marker.bindPopup(
        `<div style="font-family:Be Vietnam Pro,sans-serif;max-width:210px;line-height:1.4;">
          <strong style="color:#0f172a;font-size:13px;">Điểm tập kết minh họa</strong>
          <span style="display:inline-block;margin-left:4px;padding:1px 6px;border-radius:4px;background:#e2e8f0;color:#334155;font-size:12px;font-weight:700;">Chưa kiểm chứng</span>
          <p style="margin:5px 0 0;font-size:12px;color:#334155;">Hỏi thầy cô, chính quyền nơi tập trung thật (${TYPE_LABEL[lm.type].replace(' (MINH HỌA)', '')}).</p>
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

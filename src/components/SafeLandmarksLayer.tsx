import { useEffect } from 'react';
import L from 'leaflet';
import type { SafeLandmark, WeatherPointReading } from '../types';

interface SafeLandmarksLayerProps {
  map: L.Map | null;
  landmarks: SafeLandmark[];
  nearbyRainPoints: WeatherPointReading[];
}

const TYPE_EMOJI: Record<SafeLandmark['type'], string> = {
  school: '🏫',
  ubnd: '🏛',
  medical: '➕',
  shelter: '🏠',
  route: '🛣',
};

const TYPE_LABEL: Record<SafeLandmark['type'], string> = {
  school: 'Điểm trường dự phòng',
  ubnd: 'UBND / chỉ huy phòng chống thiên tai',
  medical: 'Trạm y tế hỗ trợ',
  shelter: 'Nhà văn hóa / điểm trú tạm',
  route: 'Tuyến đường cao dự phòng',
};

export function SafeLandmarksLayer({ map, landmarks, nearbyRainPoints }: SafeLandmarksLayerProps) {
  useEffect(() => {
    if (!map) return;
    const group = L.layerGroup().addTo(map);

    // Safe local backup landmarks
    for (const lm of landmarks) {
      const icon = L.divIcon({
        className: 'safe-landmark-icon',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:#1e6b3a;color:#fff;border:2.5px solid #fffdf7;box-shadow:0 2px 6px rgba(0,0,0,0.35);font-size:14px;">${TYPE_EMOJI[lm.type]}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker(lm.coords, { icon }).addTo(group);
      marker.bindPopup(
        `<div style="font-family:Be Vietnam Pro,sans-serif;max-width:220px;line-height:1.4;">
          <strong style="color:#1e6b3a;">${lm.name}</strong><br/>
          <span style="font-size:12px;color:#475569;">${TYPE_LABEL[lm.type]}</span>
          <p style="margin:6px 0 0;font-size:12.5px;color:#1e293b;">${lm.roleNote}</p>
        </div>`
      );
    }

    // Subtle rain indicators when nearby points report rain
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
          `Mưa lân cận (${pt.directionLabel}): ~${pt.rainMmH.toFixed(1).replace('.', ',')} mm/giờ`,
          { direction: 'top' }
        )
        .addTo(group);
    }

    return () => {
      group.remove();
    };
  }, [map, landmarks, nearbyRainPoints]);

  return null;
}

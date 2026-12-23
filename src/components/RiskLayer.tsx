import { useEffect } from 'react';
import L from 'leaflet';
import { formatIsoDateVi, isZoneActive, RISK_TYPE_LABEL } from '../data/greenmapData';
import type { Province, RiskZone } from '../types';

interface RiskLayerProps {
  map: L.Map | null;
  province: Province;
  validActive: RiskZone[];
  invalidOrExpired: RiskZone[];
  nearestZoneId?: string | null;
}

export function RiskLayer({ map, province, validActive, invalidOrExpired, nearestZoneId }: RiskLayerProps) {
  useEffect(() => {
    if (!map) return;

    const group = L.layerGroup();

    // Approximate province bounding box (NOT an official administrative boundary)
    if (province.bounds) {
      L.rectangle(province.bounds, {
        color: '#475569',
        weight: 1.5,
        dashArray: '4 8',
        fill: false,
      })
        .bindPopup(
          `<div style="font-size:13px;line-height:1.45">
            <strong>${province.name}</strong><br/>
            Khung bao mô phỏng gần đúng để xem bản đồ — <strong>không phải</strong> ranh giới hành chính chính thức.
          </div>`
        )
        .addTo(group);
    }

    const renderZone = (z: RiskZone) => {
      const active = isZoneActive(z);
      const isPrimary = z.id === nearestZoneId || (validActive[0]?.id === z.id && !nearestZoneId);
      const isHigh = z.level === 2;

      const style: L.PathOptions = !active
        ? {
            color: '#475569',
            fillColor: '#94a3b8',
            fillOpacity: 0.25,
            weight: 2,
            dashArray: '4 6',
          }
        : isHigh
          ? {
              color: '#991b1b',
              fillColor: '#dc2626',
              fillOpacity: 0.28,
              weight: 2.5,
              dashArray: '7 4',
            }
          : {
              color: '#92400e',
              fillColor: '#d97706',
              fillOpacity: 0.24,
              weight: 2,
              dashArray: '6 5',
            };

      const shape =
        z.geometry.kind === 'circle'
          ? L.circle(z.geometry.center, { ...style, radius: z.geometry.radiusM })
          : L.polygon(z.geometry.ring, style);

      const statusText = !active
        ? 'ĐÃ HẾT HẠN DỮ LIỆU (XÁM) — không cảnh báo từ vùng này'
        : isHigh
          ? 'Mức minh họa: CAO (MÔ PHỎNG)'
          : 'Mức minh họa: THEO DÕI (MÔ PHỎNG)';

      shape
        .bindPopup(
          `<div style="font-size:13px;line-height:1.45;max-width:250px">
            <strong>${z.id} · ${z.name}</strong><br/>
            <span>Loại: ${RISK_TYPE_LABEL[z.type]}</span><br/>
            <span>${statusText}</span><br/>
            <span>Bất định: ±${z.uncertaintyM.toLocaleString('vi-VN')} m</span><br/>
            <span>Hạn hiệu lực: ${formatIsoDateVi(z.validUntil)}</span><br/>
            <span style="color:#7c2d12;font-weight:600">Nguồn: ${z.source}</span><br/>
            <em>Không dùng để quyết định đi/tránh thật. Theo bản tin chính quyền/nhà trường.</em>
          </div>`
        )
        .addTo(group);

      // Draw 1 km and 2 km reference rings around active primary circle zone (NOT labeled "safe")
      if (active && isPrimary && z.geometry.kind === 'circle') {
        const rings: Array<{ extraM: number; label: string; color: string }> = [
          { extraM: 1000, label: 'Mốc 1 km', color: '#dc2626' },
          { extraM: 2000, label: 'Mốc 2 km', color: '#c2410c' },
        ];
        for (const r of rings) {
          L.circle(z.geometry.center, {
            radius: z.geometry.radiusM + r.extraM,
            color: r.color,
            weight: 1.5,
            dashArray: '4 6',
            fill: false,
            interactive: false,
          }).addTo(group);

          // North edge label for the ring
          const labelLat = z.geometry.center[0] + (z.geometry.radiusM + r.extraM) / 111_320;
          L.marker([labelLat, z.geometry.center[1]], {
            interactive: false,
            icon: L.divIcon({
              className: 'zone-label-icon',
              html: `<div style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:inline-block;width:max-content;white-space:nowrap;font-size:10px;line-height:1.25;font-weight:700;color:${r.color};background:rgba(255,255,255,0.95);border:1px solid ${r.color};border-radius:4px;padding:2px 6px;box-shadow:0 1px 2px rgba(15,23,42,0.12);">${r.label}</div>`,
              iconSize: [0, 0],
              iconAnchor: [0, 0],
            }),
          }).addTo(group);
        }
      }

      // Permanent visible label on every zone
      const centerPos: [number, number] =
        z.geometry.kind === 'circle'
          ? z.geometry.center
          : [
              z.geometry.ring.reduce((s, p) => s + p[0], 0) / z.geometry.ring.length,
              z.geometry.ring.reduce((s, p) => s + p[1], 0) / z.geometry.ring.length,
            ];

      L.marker(centerPos, {
        interactive: false,
        icon: L.divIcon({
          className: 'zone-label-icon',
          html: `<div style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:inline-block;width:max-content;white-space:nowrap;font-size:11px;line-height:1.25;font-weight:700;color:${
            active ? '#7f1d1d' : '#1e293b'
          };background:rgba(255,255,255,0.96);border:1.5px solid ${
            active ? '#991b1b' : '#475569'
          };border-radius:5px;padding:2px 7px;box-shadow:0 1px 3px rgba(15,23,42,0.16);">${z.id} · ${
            active ? 'MÔ PHỎNG' : 'HẾT HẠN'
          }</div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        }),
      }).addTo(group);
    };

    for (const z of validActive) renderZone(z);
    for (const z of invalidOrExpired) renderZone(z);

    group.addTo(map);
    return () => {
      map.removeLayer(group);
    };
  }, [map, province, validActive, invalidOrExpired, nearestZoneId]);

  return null;
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import L from 'leaflet';
import { LocateFixed, Maximize2, RotateCcw, WifiOff } from 'lucide-react';
import type { LatLng, Province } from '../types';

export type TileStatus = 'loading' | 'ok' | 'degraded';

interface ProvinceMapProps {
  province: Province;
  focusPos?: LatLng | null;
  onMapClick?: (pos: LatLng) => void;
  children?: (map: L.Map | null) => ReactNode;
}

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

export function ProvinceMap({ province, focusPos, onMapClick, children }: ProvinceMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [tileStatus, setTileStatus] = useState<TileStatus>('loading');
  const loadedRef = useRef(false);
  const errorsRef = useRef<number[]>([]);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;

  // Create Leaflet map once per mount (StrictMode safe via cleanup m.remove())
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const m = L.map(containerRef.current, {
      minZoom: 8,
      maxZoom: 16,
      zoomControl: true,
      attributionControl: true,
    });
    m.attributionControl.setPrefix(false);

    const tiles = L.tileLayer(OSM_TILE_URL, {
      maxZoom: 16,
      attribution: OSM_ATTRIBUTION,
    });

    tiles.on('tileload', () => {
      loadedRef.current = true;
      setTileStatus('ok');
    });

    tiles.on('tileerror', () => {
      const now = Date.now();
      errorsRef.current = [...errorsRef.current.filter((t) => now - t < 10_000), now];
      if (errorsRef.current.length >= 6) {
        setTileStatus('degraded');
      }
    });

    m.on('click', (e: L.LeafletMouseEvent) => {
      onMapClickRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    tiles.addTo(m);
    mapRef.current = m;
    tileRef.current = tiles;
    setMap(m);

    const onOffline = () => setTileStatus('degraded');
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('offline', onOffline);
      m.remove();
      mapRef.current = null;
      tileRef.current = null;
      setMap(null);
    };
  }, []);

  // Re-fit bounds on province change (no map recreation)
  useEffect(() => {
    const m = mapRef.current;
    if (!m || !province.bounds) return;

    m.invalidateSize();
    const pad = 0.35;
    m.setMaxBounds([
      [province.bounds[0][0] - pad, province.bounds[0][1] - pad],
      [province.bounds[1][0] + pad, province.bounds[1][1] + pad],
    ]);
    m.options.maxBoundsViscosity = 0.8;

    // Fit nicely around primary simulated zone cluster while keeping province context visible
    if (province.id === 'lang-son') {
      m.fitBounds(
        [
          [21.89, 106.54],
          [22.0, 106.67],
        ],
        { padding: [28, 28], maxZoom: 13 }
      );
    } else if (province.id === 'an-giang') {
      m.fitBounds(
        [
          [10.56, 104.98],
          [10.67, 105.1],
        ],
        { padding: [28, 28], maxZoom: 13 }
      );
    } else if (province.id === 'can-tho') {
      m.fitBounds(
        [
          [9.97, 105.7],
          [10.08, 105.83],
        ],
        { padding: [28, 28], maxZoom: 13 }
      );
    } else {
      m.fitBounds(province.bounds, { padding: [24, 24] });
    }

    loadedRef.current = false;
    errorsRef.current = [];
    const timer = window.setTimeout(() => {
      if (!loadedRef.current) setTileStatus('degraded');
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [province]);

  // Manage degraded fallback vs live OSM tile layer while keeping attribution visible
  useEffect(() => {
    const m = mapRef.current;
    const tiles = tileRef.current;
    if (!m || !tiles) return;

    if (tileStatus === 'degraded') {
      if (m.hasLayer(tiles)) m.removeLayer(tiles);
      m.attributionControl.setPrefix(
        `Sơ đồ dự phòng · Bản đồ nền: ${OSM_ATTRIBUTION} (đang mất kết nối)`
      );
    } else {
      m.attributionControl.setPrefix(false);
      if (!m.hasLayer(tiles)) tiles.addTo(m);
    }
  }, [tileStatus]);

  // Also ensure resize & orientationchange keep Leaflet sharp
  useEffect(() => {
    const handleResize = () => {
      mapRef.current?.invalidateSize();
      window.setTimeout(() => mapRef.current?.invalidateSize(), 200);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const handleRetryTiles = () => {
    errorsRef.current = [];
    loadedRef.current = false;
    setTileStatus('loading');
    const m = mapRef.current;
    const tiles = tileRef.current;
    if (m && tiles && !m.hasLayer(tiles)) {
      tiles.addTo(m);
    }
    tiles?.redraw();
  };

  const handleFitProvince = () => {
    if (mapRef.current && province.bounds) {
      mapRef.current.fitBounds(province.bounds, { padding: [24, 24] });
    }
  };

  const handleCenterStudent = () => {
    if (mapRef.current && focusPos) {
      mapRef.current.setView([focusPos.lat, focusPos.lng], Math.max(mapRef.current.getZoom(), 13), {
        animate: true,
      });
    }
  };

  return (
    <div className="map-shell rounded-xl overflow-hidden border border-slate-300 bg-white">
      <div
        ref={containerRef}
        className="map-container"
        data-testid="leaflet-map"
        aria-label={`Bản đồ chi tiết ${province.name} với lớp vùng nguy cơ mô phỏng`}
      />

      {/* Degraded / Offline tile fallback overlay — leaves vectors + attribution visible */}
      {tileStatus === 'degraded' && (
        <div
          className="absolute top-3 left-14 right-3 z-[800] bg-[#fee2e2] border border-[#b91c1c] rounded-lg px-3 py-2 text-xs sm:text-sm text-[#7f1d1d] flex flex-wrap items-center justify-between gap-2 shadow-sm"
          role="alert"
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mất kết nối bản đồ nền — đang xem sơ đồ vùng nguy cơ MÔ PHỎNG.</span>
          </span>
          <button
            type="button"
            onClick={handleRetryTiles}
            className="min-h-[36px] px-3 py-1 rounded-md bg-[#7f1d1d] text-white text-xs font-semibold hover:bg-[#450a0a] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Thử lại
          </button>
        </div>
      )}

      {/* Map view controls (44px touch targets; offset below floating mobile header) */}
      <div className="absolute right-3 top-[66px] z-[800] flex flex-col gap-1.5 lg:top-3">
        <button
          type="button"
          onClick={handleFitProvince}
          title="Xem khung tỉnh"
          aria-label="Thu phóng về toàn bộ khung bao tỉnh"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
        {focusPos && (
          <button
            type="button"
            onClick={handleCenterStudent}
            title="Căn về vị trí hiện tại"
            aria-label="Căn bản đồ về vị trí đang theo dõi"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-[#9a3412] shadow-sm hover:bg-[#fff7ed]"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Compact legend: sleek single row on mobile above sheet, full labels on desktop */}
      <div className="mobile-map-legend pointer-events-none absolute left-2 z-[750] flex items-center gap-2 rounded-lg border border-slate-300 bg-white/95 px-2 py-1 text-[10px] leading-tight text-slate-800 shadow-sm lg:bottom-2 lg:gap-3 lg:px-2.5 lg:py-1.5 lg:text-[11px]">
        <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-dashed border-[#991b1b] bg-[#dc2626]/25 lg:h-3 lg:w-3" aria-hidden="true" />
          <span className="lg:hidden">Vùng</span>
          <span className="hidden lg:inline">Vùng mô phỏng (500m/1km/2km)</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-dashed border-[#475569] bg-[#f8fafc] lg:h-3 lg:w-3" aria-hidden="true" />
          <span className="lg:hidden">Tập kết</span>
          <span className="hidden lg:inline">Tập kết MINH HỌA</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#334155] bg-[#1d4ed8] lg:h-3 lg:w-3" aria-hidden="true" />
          <span className="lg:hidden">Em</span>
          <span className="hidden lg:inline">Vị trí học sinh</span>
        </span>
      </div>

      {children?.(map)}
    </div>
  );
}

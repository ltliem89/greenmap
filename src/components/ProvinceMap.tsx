import { useEffect, useRef, useState, type ReactNode } from 'react';
import L from 'leaflet';
import { LocateFixed, Maximize2, Minus, Plus, RotateCcw, WifiOff } from 'lucide-react';
import type { LatLng, Province } from '../types';

export type TileStatus = 'loading' | 'ok' | 'degraded';

interface ProvinceMapProps {
  province: Province;
  focusPos?: LatLng | null;
  onMapClick?: (pos: LatLng) => void;
  /** Báo trạng thái tile lên App để hiện panel dự phòng + danh sách vùng. */
  onTileStatusChange?: (status: TileStatus) => void;
  children?: (map: L.Map | null) => ReactNode;
}

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
/** Dự phòng nhanh (VIỆC 7.1): không chờ 6 lỗi/8 giây như trước. */
const TILE_ERROR_THRESHOLD = 3;
const TILE_ERROR_WINDOW_MS = 5_000;
const TILE_LOAD_TIMEOUT_MS = 3_500;
const OSM_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

export function ProvinceMap({
  province,
  focusPos,
  onMapClick,
  onTileStatusChange,
  children,
}: ProvinceMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  // Measured overlay offsets (mobile): controls/banner sit below the real
  // topbar (header + lesson-step strip, incl. fallback panel / 150% font),
  // legend sits above the real OSM attribution — no fixed rem guesses.
  const [overlayTopPx, setOverlayTopPx] = useState<number | null>(null);
  const [legendBottomPx, setLegendBottomPx] = useState<number | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [tileStatus, setTileStatus] = useState<TileStatus>('loading');
  const loadedRef = useRef(false);
  const lastTileLoadRef = useRef(0);
  const errorsRef = useRef<number[]>([]);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;
  const onTileStatusChangeRef = useRef(onTileStatusChange);
  onTileStatusChangeRef.current = onTileStatusChange;

  useEffect(() => {
    onTileStatusChangeRef.current?.(tileStatus);
  }, [tileStatus]);

  // Create Leaflet map once per mount (StrictMode safe via cleanup m.remove())
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const m = L.map(containerRef.current, {
      minZoom: 8,
      maxZoom: 16,
      // Nút zoom mặc định Leaflet chỉ 30px trên desktop — tắt và dùng
      // nút +/- tự dựng 44px trong .map-view-controls bên dưới.
      zoomControl: false,
      attributionControl: true,
    });
    m.attributionControl.setPrefix(false);

    const tiles = L.tileLayer(OSM_TILE_URL, {
      maxZoom: 16,
      attribution: OSM_ATTRIBUTION,
    });

    tiles.on('tileload', () => {
      loadedRef.current = true;
      lastTileLoadRef.current = Date.now();
      errorsRef.current = [];
      setTileStatus('ok');
    });

    tiles.on('tileerror', () => {
      if (!navigator.onLine) {
        setTileStatus('degraded');
        return;
      }
      const now = Date.now();
      errorsRef.current = [
        ...errorsRef.current.filter((t) => now - t < TILE_ERROR_WINDOW_MS),
        now,
      ];
      if (
        errorsRef.current.length >= TILE_ERROR_THRESHOLD &&
        now - lastTileLoadRef.current > TILE_ERROR_WINDOW_MS
      ) {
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
    // Mạng trở lại: tự thử tải tile lại, không mất tỉnh/dự đoán/mức cảnh báo
    // (trạng thái đó nằm ở App, bản đồ không tải lại trang).
    const onOnline = () => {
      errorsRef.current = [];
      loadedRef.current = false;
      setTileStatus('loading');
      tiles.redraw();
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    // Nút "Thử lại" ở panel dự phòng của App dùng chung đường thử lại này.
    window.addEventListener('greenmap:retry-tiles', onOnline);
    if (!navigator.onLine) setTileStatus('degraded');

    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('greenmap:retry-tiles', onOnline);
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
    if (!navigator.onLine) {
      setTileStatus('degraded');
      return;
    }
    const timer = window.setTimeout(() => {
      if (!loadedRef.current) setTileStatus('degraded');
    }, TILE_LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [province]);

  // Dự phòng khi tile lỗi: GIỮ lớp tile trên bản đồ (nền gạch chéo sơ đồ
  // hiện qua chỗ tile trống, vector vùng vẫn thấy, attribution còn đủ) để
  // tile tải được lúc nào là tự hồi lúc đó — gỡ lớp như trước thì kẹt
  // degraded tới khi bấm Thử lại.
  useEffect(() => {
    const m = mapRef.current;
    const tiles = tileRef.current;
    if (!m || !tiles) return;

    if (!m.hasLayer(tiles)) tiles.addTo(m);
    if (tileStatus === 'degraded') {
      m.attributionControl.setPrefix(
        `Sơ đồ dự phòng · Bản đồ nền: ${OSM_ATTRIBUTION} (đang mất kết nối)`
      );
    } else {
      m.attributionControl.setPrefix(false);
    }
  }, [tileStatus]);

  // Xoay dọc/ngang: chỉ đo lại khung, giữ nguyên tâm + zoom + trạng thái
  // (không fitBounds lại, không tải lại trang) — VIỆC 5.1.
  useEffect(() => {
    let timer = 0;
    const handleResize = () => {
      window.requestAnimationFrame(() => {
        mapRef.current?.invalidateSize({ pan: false });
      });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        mapRef.current?.invalidateSize({ pan: false });
      }, 250);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, []);

  // Đo thật vị trí dải bước (topbar) + attribution để nút điều khiển không
  // bị dải bước che và legend không đè attribution, kể cả khi panel dự
  // phòng xuất hiện, chữ 150% hay sheet kéo lên/xuống. CSS trong index.css
  // chỉ là mốc dự phòng trước lần đo đầu.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const apply = () => {
      const shellRect = shell.getBoundingClientRect();
      const topbar = document.querySelector('.mobile-shell-topbar');
      if (topbar) {
        const topbarRect = topbar.getBoundingClientRect();
        const nextTop =
          topbarRect.bottom > shellRect.top
            ? Math.round(topbarRect.bottom - shellRect.top + 8)
            : null;
        setOverlayTopPx((prev) => (prev === nextTop ? prev : nextTop));
      } else {
        setOverlayTopPx((prev) => (prev === null ? prev : null));
      }
      const attribution = shell.querySelector('.leaflet-control-attribution');
      if (attribution) {
        const attrRect = attribution.getBoundingClientRect();
        const nextBottom = Math.round(shellRect.bottom - attrRect.top + 6);
        setLegendBottomPx((prev) => (prev === nextBottom ? prev : nextBottom));
      }
    };
    apply();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null;
    if (ro) {
      ro.observe(shell);
      const topbar = document.querySelector('.mobile-shell-topbar');
      if (topbar) ro.observe(topbar);
      const sheet = document.querySelector('[data-testid="mobile-bottom-sheet"]');
      if (sheet) ro.observe(sheet);
      const attribution = shell.querySelector('.leaflet-control-attribution');
      if (attribution) ro.observe(attribution);
    }
    window.addEventListener('resize', apply);
    window.visualViewport?.addEventListener('resize', apply);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', apply);
      window.visualViewport?.removeEventListener('resize', apply);
    };
  }, [tileStatus]);

  const handleRetryTiles = () => {
    errorsRef.current = [];
    loadedRef.current = false;
    if (!navigator.onLine) {
      setTileStatus('degraded');
      return;
    }
    setTileStatus('loading');
    const m = mapRef.current;
    const tiles = tileRef.current;
    if (m && tiles && !m.hasLayer(tiles)) {
      tiles.addTo(m);
    }
    tiles?.redraw();
    window.setTimeout(() => {
      if (!loadedRef.current) setTileStatus('degraded');
    }, TILE_LOAD_TIMEOUT_MS);
  };

  const handleFitProvince = () => {
    if (mapRef.current && province.bounds) {
      mapRef.current.fitBounds(province.bounds, { padding: [24, 24] });
    }
  };

  const handleCenterStudent = () => {
    if (mapRef.current && focusPos) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      mapRef.current.setView([focusPos.lat, focusPos.lng], Math.max(mapRef.current.getZoom(), 13), {
        animate: !reducedMotion,
      });
    }
  };

  return (
    <div ref={shellRef} className="map-shell rounded-xl overflow-hidden border border-slate-300 bg-white">
      {/* Popup/tooltip Leaflet: chữ >=12px, nút đóng vùng chạm 44px
          (mặc định Leaflet chỉ 24px). Đặt tại đây vì index.css ngoài phạm vi làn này. */}
      <style>{`
        .map-shell .leaflet-popup-content { font-size: 12px; line-height: 1.45; margin: 13px 52px 13px 20px; }
        .map-shell .leaflet-tooltip { font-size: 12px; line-height: 1.35; }
        .map-shell .leaflet-popup-close-button {
          width: 44px !important; height: 44px !important;
          line-height: 44px !important; font-size: 20px !important;
          top: 0 !important; right: 0 !important;
        }
      `}</style>
      <div
        ref={containerRef}
        className="map-container"
        data-testid="leaflet-map"
        aria-label={`Bản đồ chi tiết ${province.name} với lớp vùng nguy cơ mô phỏng`}
      />

      {/* Degraded / Offline tile fallback overlay — leaves vectors + attribution visible */}
      {tileStatus === 'degraded' && (
        <div
          className="tile-fallback-banner absolute left-3 right-[4.25rem] z-[800] flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#b91c1c] bg-[#fee2e2] px-3 py-2 text-sm text-[#7f1d1d] shadow-sm"
          style={overlayTopPx !== null ? { top: overlayTopPx } : undefined}
          role="alert"
        >
          <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">
              Mất kết nối bản đồ nền — đang xem sơ đồ vùng nguy cơ MÔ PHỎNG. Thiếu dữ liệu
              không có nghĩa là an toàn.
            </span>
          </span>
          <button
            type="button"
            onClick={handleRetryTiles}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 break-words rounded-md bg-[#7f1d1d] px-3 py-1 text-center text-sm font-semibold text-white hover:bg-[#450a0a]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Thử lại
          </button>
        </div>
      )}

      {/* Map view controls (44px touch targets; top measured below the
          mobile header + lesson-step strip so the strip never covers them) */}
      <div
        className="map-view-controls absolute z-[800] flex flex-col gap-1.5"
        style={overlayTopPx !== null ? { top: overlayTopPx } : undefined}
      >
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          title="Phóng to bản đồ"
          aria-label="Phóng to bản đồ"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          title="Thu nhỏ bản đồ"
          aria-label="Thu nhỏ bản đồ"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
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

      {/* Compact legend: bottom measured above the OSM attribution so the
          two never overlap; full labels on desktop */}
      <div
        className="mobile-map-legend pointer-events-none absolute left-2 z-[750] flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border border-slate-300 bg-white/95 px-2 py-1 text-xs leading-tight text-slate-800 shadow-sm lg:gap-3 lg:px-2.5 lg:py-1.5"
        style={legendBottomPx !== null ? { bottom: legendBottomPx } : undefined}
      >
        <span className="inline-flex min-w-0 items-center gap-1 break-words font-medium">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-dashed border-[#991b1b] bg-[#dc2626]/25 lg:h-3 lg:w-3" aria-hidden="true" />
          <span className="lg:hidden">Vùng MÔ PHỎNG</span>
          <span className="hidden lg:inline">Vùng mô phỏng (500m/1km/2km)</span>
        </span>
        <span className="inline-flex min-w-0 items-center gap-1 break-words font-medium">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-dashed border-[#475569] bg-[#f8fafc] lg:h-3 lg:w-3" aria-hidden="true" />
          <span className="lg:hidden">Tập kết MINH HỌA</span>
          <span className="hidden lg:inline">Tập kết MINH HỌA</span>
        </span>
        <span className="inline-flex min-w-0 items-center gap-1 break-words font-medium">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#334155] bg-[#1d4ed8] lg:h-3 lg:w-3" aria-hidden="true" />
          <span className="lg:hidden">Em</span>
          <span className="hidden lg:inline">Vị trí học sinh</span>
        </span>
      </div>

      {children?.(map)}
    </div>
  );
}

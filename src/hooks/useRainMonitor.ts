import { useCallback, useEffect, useRef, useState } from 'react';
import type { LatLng, RainAlertState, RainMode } from '../types';
import {
  RAIN_REFRESH_INTERVAL_MS,
  RAIN_STALE_MS,
  buildSimulatedRainState,
  createLoadingRainState,
  createStaleRainState,
  createUnknownRainState,
  fetchLiveRainStatus,
  snapToRainGrid,
} from '../lib/weatherAndRisk';

export function useRainMonitor(center: LatLng | null, scopeLabel = 'tâm tỉnh') {
  const [rainMode, setRainMode] = useState<RainMode>('live');
  const [rainState, setRainState] = useState<RainAlertState>(() =>
    center ? createLoadingRainState(scopeLabel) : createUnknownRainState(scopeLabel)
  );
  const [refreshTick, setRefreshTick] = useState(0);
  const lastFetchedMsRef = useRef<number | null>(null);

  const refresh = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  const snapped = center ? snapToRainGrid(center.lat, center.lng) : null;
  const snappedLatStr = snapped?.latStr ?? '';
  const snappedLngStr = snapped?.lngStr ?? '';

  useEffect(() => {
    if (!center || !snapped) {
      setRainState(createUnknownRainState(scopeLabel, 'Chưa chọn khu vực theo dõi mưa.'));
      return;
    }

    if (rainMode !== 'live') {
      setRainState(buildSimulatedRainState(rainMode, { lat: snapped.lat, lng: snapped.lng }));
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 7000);

    setRainState(createLoadingRainState(scopeLabel));

    fetchLiveRainStatus({ lat: snapped.lat, lng: snapped.lng }, controller.signal, scopeLabel)
      .then((res) => {
        window.clearTimeout(timeoutId);
        lastFetchedMsRef.current = res.updatedAtMs ?? Date.now();
        setRainState(res);
      })
      .catch(() => {
        window.clearTimeout(timeoutId);
        setRainState(
          createUnknownRainState(
            scopeLabel,
            'Không kết nối được mô hình thời tiết Open-Meteo (mất mạng hoặc quá thời gian chờ).'
          )
        );
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [snappedLatStr, snappedLngStr, scopeLabel, rainMode, refreshTick]);

  // Auto-refresh every 10 minutes while visible, and mark stale if > 30 min old.
  useEffect(() => {
    if (!center || rainMode !== 'live') return;

    const refreshInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setRefreshTick((n) => n + 1);
      }
    }, RAIN_REFRESH_INTERVAL_MS);

    const staleInterval = window.setInterval(() => {
      setRainState((prev) => {
        if (prev.source !== 'live' || prev.loading || prev.updatedAtMs === null) return prev;
        if (Date.now() - prev.updatedAtMs > RAIN_STALE_MS) {
          return createStaleRainState(prev.scopeLabel, prev.updatedAtMs);
        }
        return prev;
      });
    }, 60_000);

    return () => {
      window.clearInterval(refreshInterval);
      window.clearInterval(staleInterval);
    };
  }, [Boolean(center), rainMode]);

  return { rainMode, setRainMode, rainState, refresh, snappedCenter: snapped };
}

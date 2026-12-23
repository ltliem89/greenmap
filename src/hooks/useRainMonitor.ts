import { useCallback, useEffect, useState } from 'react';
import type { LatLng, RainAlertState, RainMode } from '../types';
import { buildSimulatedRainState, fetchLiveRainStatus } from '../lib/weatherAndRisk';

function createInitialState(): RainAlertState {
  return {
    level: 'CLEAR',
    source: 'live',
    loading: false,
    error: null,
    localRainMmH: 0,
    nearbyMaxMmH: 0,
    nearbyDirection: null,
    nearbyPoints: [],
    temperatureC: null,
    headline: 'Chưa tải dữ liệu mưa.',
    advice: 'Chọn tỉnh hoặc bấm làm mới để kiểm tra lượng mưa tại chỗ và khu vực lân cận.',
    updatedAtMs: null,
  };
}

export function useRainMonitor(center: LatLng | null) {
  const [rainMode, setRainMode] = useState<RainMode>('live');
  const [rainState, setRainState] = useState<RainAlertState>(createInitialState);
  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = useCallback(() => setRefreshTick((n) => n + 1), []);

  useEffect(() => {
    if (!center) {
      setRainState(createInitialState());
      return;
    }

    if (rainMode !== 'live') {
      setRainState(buildSimulatedRainState(rainMode, center));
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 7000);

    setRainState((prev) => ({ ...prev, loading: true, error: null }));

    fetchLiveRainStatus(center, controller.signal)
      .then((res) => {
        window.clearTimeout(timeoutId);
        setRainState(res);
      })
      .catch(() => {
        window.clearTimeout(timeoutId);
        // Graceful fallback without faking rain — clearly labeled offline/fallback
        setRainState({
          ...buildSimulatedRainState('sim-nearby-rain', center),
          source: 'fallback',
          loading: false,
          error: 'Không kết nối được dịch vụ thời tiết trực tiếp — đang hiển thị kịch bản mẫu mưa lân cận để thực hành.',
        });
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [center?.lat.toFixed(2), center?.lng.toFixed(2), rainMode, refreshTick]);

  return { rainMode, setRainMode, rainState, refresh };
}

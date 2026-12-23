import { useCallback, useEffect, useRef, useState } from 'react';
import type { GpsState, PositionSample } from '../types';
import { isFiniteNum } from '../lib/geo';

interface UseGeolocationOptions {
  onSample: (sample: PositionSample) => void;
}

export function useGeolocation({ onSample }: UseGeolocationOptions) {
  const [gpsState, setGpsState] = useState<GpsState>('off');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFixAtMs, setLastFixAtMs] = useState<number | null>(null);
  const watchRef = useRef<number | null>(null);
  const activeGuardRef = useRef<boolean>(false);
  const onSampleRef = useRef(onSample);
  onSampleRef.current = onSample;

  const clearWatchInternal = useCallback(() => {
    if (watchRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchRef.current);
    }
    watchRef.current = null;
    activeGuardRef.current = false;
  }, []);

  // Fail-closed: while waiting for / denied a fix there is no position, so
  // feed the engine a no-data sample -> UNKNOWN_GRAY "Thiếu dữ liệu"
  // (accuracyM null keeps App from storing a NaN currentFix).
  const emitMissingData = useCallback(() => {
    onSampleRef.current({
      lat: Number.NaN,
      lng: Number.NaN,
      accuracyM: null,
      speedMps: null,
      headingDeg: null,
      timestampMs: Date.now(),
      source: 'gps',
    });
  }, []);

  const stop = useCallback(() => {
    clearWatchInternal();
    setGpsState('off');
    setErrorMessage(null);
    setLastFixAtMs(null);
  }, [clearWatchInternal]);

  const pauseHidden = useCallback(() => {
    if (watchRef.current !== null || activeGuardRef.current) {
      clearWatchInternal();
      emitMissingData();
      setGpsState('paused_hidden');
      setErrorMessage('Đã tạm dừng GPS khi ẩn ứng dụng để tiết kiệm pin. Bấm Bật GPS khi quay lại.');
    }
  }, [clearWatchInternal, emitMissingData]);

  const start = useCallback(() => {
    if (activeGuardRef.current) return;

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      emitMissingData();
      setGpsState('insecure_http');
      setErrorMessage('GPS cần kết nối HTTPS an toàn. Vui lòng mở qua HTTPS hoặc dùng Mô phỏng di chuyển.');
      return;
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      emitMissingData();
      setGpsState('unsupported');
      setErrorMessage('Trình duyệt này không hỗ trợ GPS. Hãy dùng chế độ Mô phỏng di chuyển.');
      return;
    }

    clearWatchInternal();
    activeGuardRef.current = true;
    setGpsState('requesting');
    setErrorMessage(null);
    emitMissingData();

    try {
      watchRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const ts = pos.timestamp || Date.now();
          setGpsState('active');
          setErrorMessage(null);
          setLastFixAtMs(ts);
          onSampleRef.current({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracyM: isFiniteNum(pos.coords.accuracy) ? pos.coords.accuracy : null,
            speedMps: isFiniteNum(pos.coords.speed) && pos.coords.speed >= 0 ? pos.coords.speed : null,
            headingDeg: isFiniteNum(pos.coords.heading) ? pos.coords.heading : null,
            timestampMs: ts,
            source: 'gps',
          });
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            clearWatchInternal();
            emitMissingData();
            setGpsState('denied');
            setErrorMessage(
              'Quyền truy cập vị trí bị từ chối hoặc khung xem trước đang chặn GPS. Hãy bật quyền vị trí trong trình duyệt hoặc dùng Mô phỏng di chuyển.'
            );
          } else if (err.code === err.TIMEOUT) {
            setGpsState('error');
            setErrorMessage('Hết thời gian chờ tín hiệu GPS (20 giây) — vẫn đang thử lại. Bạn có thể chuyển sang Mô phỏng di chuyển.');
          } else {
            setGpsState('error');
            setErrorMessage('Không lấy được tín hiệu GPS lúc này (vị trí không khả dụng). Đang chờ tín hiệu mới.');
          }
        },
        { enableHighAccuracy: true, timeout: 20_000, maximumAge: 3_000 }
      );
    } catch {
      clearWatchInternal();
      emitMissingData();
      setGpsState('error');
      setErrorMessage(
        'Khung trình duyệt hiện tại chặn yêu cầu định vị GPS. Hãy dùng chế độ Mô phỏng di chuyển để xem luồng cảnh báo.'
      );
    }
  }, [clearWatchInternal, emitMissingData]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        pauseHidden();
      }
    };
    const onPageHide = () => pauseHidden();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      clearWatchInternal();
    };
  }, [clearWatchInternal, pauseHidden]);

  return { gpsState, errorMessage, lastFixAtMs, start, stop };
}

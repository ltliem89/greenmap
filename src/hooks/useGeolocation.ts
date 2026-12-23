import { useCallback, useEffect, useRef, useState } from 'react';
import type { GpsState, PositionSample } from '../types';
import { isFiniteNum } from '../lib/geo';

interface UseGeolocationOptions {
  onSample: (sample: PositionSample) => void;
}

export function useGeolocation({ onSample }: UseGeolocationOptions) {
  const [gpsState, setGpsState] = useState<GpsState>('off');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const watchRef = useRef<number | null>(null);
  const onSampleRef = useRef(onSample);
  onSampleRef.current = onSample;

  const stop = useCallback(() => {
    if (watchRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchRef.current);
    }
    watchRef.current = null;
    setGpsState('off');
    setErrorMessage(null);
  }, []);

  const start = useCallback(() => {
    stop();
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsState('unsupported');
      setErrorMessage('Trình duyệt này không hỗ trợ GPS. Hãy dùng chế độ Mô phỏng di chuyển.');
      return;
    }

    setGpsState('requesting');
    setErrorMessage(null);

    try {
      watchRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          setGpsState('active');
          setErrorMessage(null);
          onSampleRef.current({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracyM: isFiniteNum(pos.coords.accuracy) ? pos.coords.accuracy : null,
            speedMps: isFiniteNum(pos.coords.speed) && pos.coords.speed >= 0 ? pos.coords.speed : null,
            headingDeg: isFiniteNum(pos.coords.heading) ? pos.coords.heading : null,
            timestampMs: pos.timestamp || Date.now(),
            source: 'gps',
          });
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGpsState('denied');
            setErrorMessage(
              'Quyền truy cập vị trí bị từ chối hoặc khung xem trước đang chặn GPS. Hãy bật quyền vị trí trong trình duyệt hoặc dùng chế độ Mô phỏng di chuyển.'
            );
            if (watchRef.current !== null) {
              navigator.geolocation.clearWatch(watchRef.current);
              watchRef.current = null;
            }
          } else if (err.code === err.TIMEOUT) {
            setGpsState('error');
            setErrorMessage('Hết thời gian chờ tín hiệu GPS — vẫn đang thử lại. Bạn có thể chuyển sang Mô phỏng di chuyển.');
          } else {
            setGpsState('error');
            setErrorMessage('Không lấy được tín hiệu GPS lúc này (vị trí không khả dụng). Đang giữ chờ tự hồi.');
          }
        },
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 }
      );
    } catch {
      setGpsState('error');
      setErrorMessage(
        'Khung trình duyệt hiện tại chặn yêu cầu định vị GPS. Hãy dùng chế độ Mô phỏng di chuyển để xem toàn bộ luồng cảnh báo.'
      );
    }
  }, [stop]);

  useEffect(() => stop, [stop]);

  return { gpsState, errorMessage, start, stop };
}

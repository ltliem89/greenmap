import { useCallback, useEffect, useRef, useState } from 'react';
import type { SensorPermissionState, SensorReading } from '../types';

const DEFAULT_SENSOR: SensorReading = {
  permission: 'off',
  slopeDeg: 0,
  accelerationPeak: 0,
  compassHeadingDeg: null,
  isSimulated: false,
  message: null,
};

interface OrientationEventWithPermission extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface EventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function useDeviceSensors() {
  const [sensor, setSensor] = useState<SensorReading>(DEFAULT_SENSOR);
  const cleanupRef = useRef<(() => void) | null>(null);
  const accelDecayRef = useRef<number>(0);

  const stop = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = null;
    accelDecayRef.current = 0;
    setSensor(DEFAULT_SENSOR);
  }, []);

  const attachListeners = useCallback(() => {
    cleanupRef.current?.();

    const onOrientation = (e: DeviceOrientationEvent) => {
      const ext = e as OrientationEventWithPermission;
      const beta = typeof e.beta === 'number' ? Math.abs(e.beta) : 0;
      const gamma = typeof e.gamma === 'number' ? Math.abs(e.gamma) : 0;
      // Estimate relative phone/ground tilt gently capped to [0, 60] deg
      const tilt = Math.min(60, Math.round(Math.hypot(Math.min(beta, 60), Math.min(gamma, 60))));
      const heading =
        typeof ext.webkitCompassHeading === 'number'
          ? ext.webkitCompassHeading
          : typeof e.alpha === 'number'
            ? (360 - e.alpha) % 360
            : null;

      setSensor((prev) => ({
        ...prev,
        permission: 'active',
        isSimulated: false,
        slopeDeg: tilt,
        compassHeadingDeg: heading !== null && Number.isFinite(heading) ? Math.round(heading) : prev.compassHeadingDeg,
        message: 'Đang đọc cảm biến nghiêng & la bàn trên thiết bị.',
      }));
    };

    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const mag = Math.hypot(x, y, z);
      const excess = Math.max(0, Math.abs(mag - 9.81));
      accelDecayRef.current = Math.max(excess, accelDecayRef.current * 0.85);
      setSensor((prev) => ({
        ...prev,
        permission: 'active',
        isSimulated: false,
        accelerationPeak: Number(accelDecayRef.current.toFixed(1)),
      }));
    };

    window.addEventListener('deviceorientation', onOrientation);
    window.addEventListener('devicemotion', onMotion);

    cleanupRef.current = () => {
      window.removeEventListener('deviceorientation', onOrientation);
      window.removeEventListener('devicemotion', onMotion);
    };
  }, []);

  const requestPermission = useCallback(async (): Promise<SensorPermissionState> => {
    if (typeof window === 'undefined') return 'unsupported';
    const hasOrientation = 'DeviceOrientationEvent' in window;
    const hasMotion = 'DeviceMotionEvent' in window;
    if (!hasOrientation && !hasMotion) {
      setSensor({
        ...DEFAULT_SENSOR,
        permission: 'unsupported',
        message: 'Thiết bị này không có cảm biến chuyển động. Bạn có thể kéo thanh mô phỏng độ dốc bên dưới.',
      });
      return 'unsupported';
    }

    setSensor((prev) => ({ ...prev, permission: 'requesting', message: 'Đang xin quyền cảm biến thiết bị…' }));

    try {
      const oriCtor = window.DeviceOrientationEvent as unknown as EventConstructorWithPermission;
      const motCtor = window.DeviceMotionEvent as unknown as EventConstructorWithPermission;

      if (typeof oriCtor?.requestPermission === 'function') {
        const res = await oriCtor.requestPermission();
        if (res !== 'granted') {
          setSensor({
            ...DEFAULT_SENSOR,
            permission: 'denied',
            message: 'Quyền cảm biến bị từ chối. Bạn vẫn có thể mô phỏng độ dốc/trơn trượt ngay trên bản đồ.',
          });
          return 'denied';
        }
      }
      if (typeof motCtor?.requestPermission === 'function') {
        const res = await motCtor.requestPermission();
        if (res !== 'granted') {
          setSensor({
            ...DEFAULT_SENSOR,
            permission: 'denied',
            message: 'Quyền cảm biến chuyển động bị từ chối. Bạn vẫn có thể mô phỏng độ dốc/trơn trượt.',
          });
          return 'denied';
        }
      }

      attachListeners();
      setSensor((prev) => ({
        ...prev,
        permission: 'active',
        isSimulated: false,
        message: 'Đã bật cảm biến nghiêng & chuyển động. Trên máy tính không có con quay, hãy dùng thanh mô phỏng độ dốc.',
      }));
      return 'active';
    } catch {
      setSensor({
        ...DEFAULT_SENSOR,
        permission: 'denied',
        message: 'Không bật được cảm biến trong trình duyệt này. Đã chuyển sang sẵn sàng mô phỏng độ dốc.',
      });
      return 'denied';
    }
  }, [attachListeners]);

  const setSimulatedSlope = useCallback((slopeDeg: number, accelPeak?: number) => {
    cleanupRef.current?.();
    cleanupRef.current = null;
    setSensor((prev) => ({
      ...prev,
      permission: prev.permission === 'off' ? 'active' : prev.permission,
      isSimulated: true,
      slopeDeg: Math.max(0, Math.min(60, Math.round(slopeDeg))),
      accelerationPeak: accelPeak !== undefined ? accelPeak : prev.accelerationPeak,
      message: 'Đang dùng cảm biến mô phỏng độ dốc để thử cảnh báo trơn trượt.',
    }));
  }, []);

  const triggerSimulatedShake = useCallback(() => {
    setSensor((prev) => ({
      ...prev,
      permission: prev.permission === 'off' ? 'active' : prev.permission,
      isSimulated: true,
      accelerationPeak: 6.2,
      message: 'Đã mô phỏng rung lắc/trượt chân trên đường ướt.',
    }));
    window.setTimeout(() => {
      setSensor((prev) => (prev.isSimulated ? { ...prev, accelerationPeak: 0 } : prev));
    }, 3500);
  }, []);

  useEffect(() => () => cleanupRef.current?.(), []);

  return { sensor, requestPermission, stop, setSimulatedSlope, triggerSimulatedShake };
}

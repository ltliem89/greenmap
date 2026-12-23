import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  getVibrationPreference,
  isVibrationSupported,
  setVibrationPreference,
  subscribeVibrationPreference,
} from '../lib/audioAlert';
import type { CompassReading, MotionClass, SensorPermissionState, SensorReading } from '../types';

/**
 * Session vibration preference (Việc 4), shared by every toggle on mobile.
 * Backed by the module store in audioAlert so flipping any toggle takes
 * effect immediately (off also cancels a running pattern) and every other
 * toggle re-renders in sync. Not persisted: resets when the session ends.
 */
export function useVibrationPreference() {
  const vibrationEnabled = useSyncExternalStore(
    subscribeVibrationPreference,
    getVibrationPreference,
    () => true
  );
  const setVibrationEnabled = useCallback((enabled: boolean) => {
    setVibrationPreference(enabled);
  }, []);
  const toggleVibration = useCallback(() => {
    setVibrationPreference(!getVibrationPreference());
  }, []);
  return {
    vibrationEnabled,
    vibrationSupported: isVibrationSupported(),
    setVibrationEnabled,
    toggleVibration,
  };
}

const EMPTY_COMPASS: CompassReading = {
  headingDeg: null,
  accuracyDeg: null,
  atMs: null,
  source: 'none',
  forAlert: false,
};

const DEFAULT_SENSOR: SensorReading = {
  permission: 'off',
  motionEnabled: false,
  motionClass: 'unknown',
  slopeDeg: 0,
  accelerationPeak: 0,
  compass: EMPTY_COMPASS,
  compassHeadingDeg: null,
  isSimulated: false,
  message: null,
};

interface OrientationEventExt extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface EventCtorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function getScreenAngle(): number {
  if (typeof window === 'undefined') return 0;
  const ang = window.screen?.orientation?.angle;
  return typeof ang === 'number' && Number.isFinite(ang) ? ang : 0;
}

function circularMeanDeg(samples: number[]): number | null {
  if (samples.length === 0) return null;
  let sinSum = 0;
  let cosSum = 0;
  for (const deg of samples) {
    const rad = (deg * Math.PI) / 180;
    sinSum += Math.sin(rad);
    cosSum += Math.cos(rad);
  }
  const avg = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;
  return Math.round(((avg % 360) + 360) % 360);
}

export function useDeviceSensors() {
  const [sensor, setSensor] = useState<SensorReading>(DEFAULT_SENSOR);
  const oriCleanupRef = useRef<(() => void) | null>(null);
  const motCleanupRef = useRef<(() => void) | null>(null);
  const motionEnabledRef = useRef(false);
  const isActiveRef = useRef(false);

  // Throttled refs so high-frequency sensor events do not spam React renders
  const compassRingRef = useRef<number[]>([]);
  const lastCompassFlushRef = useRef(0);
  const lastMotionFlushRef = useRef(0);
  const accelDecayRef = useRef(0);
  const motionWindowRef = useRef<Array<{ t: number; excess: number }>>([]);
  const shakeTimerRef = useRef<number | null>(null);

  const detachOrientation = useCallback(() => {
    oriCleanupRef.current?.();
    oriCleanupRef.current = null;
    compassRingRef.current = [];
  }, []);

  const detachMotion = useCallback(() => {
    motCleanupRef.current?.();
    motCleanupRef.current = null;
    motionWindowRef.current = [];
    accelDecayRef.current = 0;
  }, []);

  const stop = useCallback(() => {
    detachOrientation();
    detachMotion();
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    motionEnabledRef.current = false;
    isActiveRef.current = false;
    setSensor(DEFAULT_SENSOR);
  }, [detachMotion, detachOrientation]);

  const pauseHidden = useCallback(() => {
    detachOrientation();
    detachMotion();
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    motionEnabledRef.current = false;
    isActiveRef.current = false;
    lastCompassFlushRef.current = 0;
    lastMotionFlushRef.current = 0;
    // Reset motion/slope too: a stale tilt/shake value must not survive the
    // hidden pause (real or simulated). No-op when sensors were never on.
    setSensor((prev) => {
      if (
        prev.permission === 'off' &&
        !prev.isSimulated &&
        !prev.motionEnabled &&
        prev.slopeDeg === 0 &&
        prev.accelerationPeak === 0
      ) {
        return prev;
      }
      return {
        ...prev,
        permission: prev.permission === 'active' ? 'paused_hidden' : prev.permission,
        compass: EMPTY_COMPASS,
        compassHeadingDeg: null,
        motionEnabled: false,
        motionClass: 'unknown',
        slopeDeg: 0,
        accelerationPeak: 0,
        isSimulated: false,
        message: 'Đã tạm dừng cảm biến khi ẩn ứng dụng để tiết kiệm pin.',
      };
    });
  }, [detachMotion, detachOrientation]);

  const attachOrientation = useCallback(() => {
    detachOrientation();

    const handleOri = (e: DeviceOrientationEvent, preferAbsolute: boolean) => {
      const now = Date.now();
      const ext = e as OrientationEventExt;

      const beta = typeof e.beta === 'number' ? Math.abs(e.beta) : 0;
      const gamma = typeof e.gamma === 'number' ? Math.abs(e.gamma) : 0;
      const tilt = Math.min(60, Math.round(Math.hypot(Math.min(beta, 60), Math.min(gamma, 60))));

      let rawHeading: number | null = null;
      let accuracyDeg: number | null = null;
      let source: CompassReading['source'] = 'none';

      // Strictly use absolute heading sources only; NEVER fall back to non-absolute alpha!
      if (typeof ext.webkitCompassHeading === 'number' && Number.isFinite(ext.webkitCompassHeading)) {
        rawHeading = ext.webkitCompassHeading;
        accuracyDeg =
          typeof ext.webkitCompassAccuracy === 'number' && Number.isFinite(ext.webkitCompassAccuracy)
            ? Math.round(ext.webkitCompassAccuracy)
            : null;
        source = 'ios-webkit';
      } else if ((preferAbsolute || e.absolute === true) && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        const screenAngle = getScreenAngle();
        rawHeading = (360 - e.alpha + screenAngle) % 360;
        source = 'android-abs';
      }

      if (rawHeading !== null) {
        compassRingRef.current.push(rawHeading);
        if (compassRingRef.current.length > 8) {
          compassRingRef.current.shift();
        }
      }

      // Throttle UI updates to ~4 Hz (250 ms)
      if (now - lastCompassFlushRef.current < 250) return;
      lastCompassFlushRef.current = now;

      const smoothed = circularMeanDeg(compassRingRef.current);
      const compass: CompassReading = {
        headingDeg: smoothed,
        accuracyDeg,
        atMs: smoothed !== null ? now : null,
        source: smoothed !== null ? source : 'none',
        forAlert: false,
      };

      setSensor((prev) => ({
        ...prev,
        permission: 'active',
        isSimulated: false,
        slopeDeg: tilt,
        compass,
        compassHeadingDeg: smoothed,
        message:
          smoothed !== null
            ? 'Đang đọc góc nghiêng máy & la bàn tham khảo (không dùng tính cảnh báo).'
            : 'Thiết bị chưa cung cấp la bàn tuyệt đối — chỉ đọc độ nghiêng máy.',
      }));
    };

    const onAbs = (e: DeviceOrientationEvent) => handleOri(e, e.absolute === true);
    const onWebkit = (e: DeviceOrientationEvent) => {
      const ext = e as OrientationEventExt;
      if (typeof ext.webkitCompassHeading === 'number' || e.absolute === true) {
        handleOri(e, e.absolute === true);
      }
    };

    window.addEventListener('deviceorientationabsolute' as any, onAbs as EventListener);
    window.addEventListener('deviceorientation', onWebkit);

    oriCleanupRef.current = () => {
      window.removeEventListener('deviceorientationabsolute' as any, onAbs as EventListener);
      window.removeEventListener('deviceorientation', onWebkit);
    };
  }, [detachOrientation]);

  const attachMotion = useCallback(() => {
    detachMotion();

    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const now = Date.now();
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const excess = Math.max(0, Math.abs(Math.hypot(x, y, z) - 9.81));
      accelDecayRef.current = Math.max(excess, accelDecayRef.current * 0.85);

      motionWindowRef.current.push({ t: now, excess });
      while (motionWindowRef.current.length > 0 && now - motionWindowRef.current[0].t > 2000) {
        motionWindowRef.current.shift();
      }

      // Throttle motion UI updates to ~2 Hz (500 ms)
      if (now - lastMotionFlushRef.current < 500) return;
      lastMotionFlushRef.current = now;

      const avg =
        motionWindowRef.current.length > 0
          ? motionWindowRef.current.reduce((sum, s) => sum + s.excess, 0) / motionWindowRef.current.length
          : 0;
      const motionClass: MotionClass =
        motionWindowRef.current.length < 3 ? 'unknown' : avg >= 0.45 ? 'moving' : 'stationary';

      setSensor((prev) => ({
        ...prev,
        permission: 'active',
        isSimulated: false,
        motionEnabled: true,
        motionClass,
        accelerationPeak: Number(accelDecayRef.current.toFixed(1)),
      }));
    };

    window.addEventListener('devicemotion', onMotion);
    motCleanupRef.current = () => window.removeEventListener('devicemotion', onMotion);
  }, [detachMotion]);

  const requestPermission = useCallback(async (): Promise<SensorPermissionState> => {
    if (typeof window === 'undefined') return 'unsupported';
    const hasOrientation = 'DeviceOrientationEvent' in window;
    if (!hasOrientation) {
      setSensor({
        ...DEFAULT_SENSOR,
        permission: 'unsupported',
        message: 'Thiết bị không có cảm biến hướng. Bạn có thể kéo thanh mô phỏng độ nghiêng máy bên dưới.',
      });
      return 'unsupported';
    }

    setSensor((prev) => ({ ...prev, permission: 'requesting', message: 'Đang xin quyền cảm biến hướng…' }));

    try {
      const oriCtor = window.DeviceOrientationEvent as unknown as EventCtorWithPermission;
      if (typeof oriCtor?.requestPermission === 'function') {
        const res = await oriCtor.requestPermission();
        if (res !== 'granted') {
          setSensor({
            ...DEFAULT_SENSOR,
            permission: 'denied',
            message: 'Quyền cảm biến bị từ chối. Bạn vẫn có thể kéo thanh mô phỏng độ nghiêng máy.',
          });
          return 'denied';
        }
      }

      isActiveRef.current = true;
      attachOrientation();
      if (motionEnabledRef.current) attachMotion();

      setSensor((prev) => ({
        ...prev,
        permission: 'active',
        isSimulated: false,
        compass: EMPTY_COMPASS,
        message: 'Đã bật cảm biến hướng. Trên máy tính không có con quay, dùng thanh mô phỏng bên dưới.',
      }));
      return 'active';
    } catch {
      setSensor({
        ...DEFAULT_SENSOR,
        permission: 'denied',
        message: 'Không bật được cảm biến trong trình duyệt này. Bạn có thể dùng thanh mô phỏng.',
      });
      return 'denied';
    }
  }, [attachMotion, attachOrientation]);

  const setMotionOptIn = useCallback(
    async (enabled: boolean) => {
      motionEnabledRef.current = enabled;
      if (!enabled) {
        detachMotion();
        setSensor((prev) => ({ ...prev, motionEnabled: false, motionClass: 'unknown', accelerationPeak: 0 }));
        return;
      }

      if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
        motionEnabledRef.current = false;
        setSensor((prev) => ({
          ...prev,
          motionEnabled: false,
          message: 'Thiết bị không hỗ trợ cảm biến chuyển động.',
        }));
        return;
      }

      try {
        const motCtor = window.DeviceMotionEvent as unknown as EventCtorWithPermission;
        if (typeof motCtor?.requestPermission === 'function') {
          const res = await motCtor.requestPermission();
          if (res !== 'granted') {
            motionEnabledRef.current = false;
            setSensor((prev) => ({
              ...prev,
              motionEnabled: false,
              message: 'Chưa cấp quyền cảm biến chuyển động.',
            }));
            return;
          }
        }
        isActiveRef.current = true;
        attachMotion();
        setSensor((prev) => ({ ...prev, motionEnabled: true, permission: prev.permission === 'off' ? 'active' : prev.permission }));
      } catch {
        motionEnabledRef.current = false;
        setSensor((prev) => ({
          ...prev,
          motionEnabled: false,
          message: 'Không bật được cảm biến chuyển động.',
        }));
      }
    },
    [attachMotion, detachMotion]
  );

  const setSimulatedSlope = useCallback(
    (slopeDeg: number, accelPeak?: number) => {
      detachOrientation();
      detachMotion();
      isActiveRef.current = false;
      setSensor((prev) => ({
        ...prev,
        permission: prev.permission === 'off' || prev.permission === 'paused_hidden' ? 'active' : prev.permission,
        isSimulated: true,
        slopeDeg: Math.max(0, Math.min(60, Math.round(slopeDeg))),
        accelerationPeak: accelPeak !== undefined ? accelPeak : prev.accelerationPeak,
        compass: EMPTY_COMPASS,
        compassHeadingDeg: null,
        message: 'Đang mô phỏng độ nghiêng máy (không phải độ dốc mặt đường).',
      }));
    },
    [detachMotion, detachOrientation]
  );

  const triggerSimulatedShake = useCallback(() => {
    setSensor((prev) => ({
      ...prev,
      permission: prev.permission === 'off' || prev.permission === 'paused_hidden' ? 'active' : prev.permission,
      isSimulated: true,
      accelerationPeak: 6.2,
      message: 'Đã mô phỏng rung lắc thiết bị.',
    }));
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => {
      setSensor((prev) => (prev.isSimulated ? { ...prev, accelerationPeak: 0 } : prev));
    }, 3500);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pauseHidden();
    };
    const onPageHide = () => pauseHidden();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      detachOrientation();
      detachMotion();
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, [detachMotion, detachOrientation, pauseHidden]);

  return { sensor, requestPermission, setMotionOptIn, stop, setSimulatedSlope, triggerSimulatedShake };
}

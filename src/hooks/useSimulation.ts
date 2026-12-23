import { useCallback, useEffect, useRef, useState } from 'react';
import type { LatLng, PositionSample } from '../types';
import { SimMover } from '../lib/alertEngine';
import { getSimStartPoint } from '../data/greenmapData';

export type SimDirectionMode = 'toward' | 'away' | 'lateral' | 'paused';

interface UseSimulationOptions {
  provinceId: string | null;
  onSample: (sample: PositionSample) => void;
}

export function useSimulation({ provinceId, onSample }: UseSimulationOptions) {
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [directionMode, setDirectionMode] = useState<SimDirectionMode>('toward');
  const [speedMps, setSpeedMps] = useState(20); // Default demo speed: crosses 2.4km → <500m in ~100s
  const [accuracyM, setAccuracyM] = useState(10);
  const [demoAutoActive, setDemoAutoActive] = useState(false);

  const moverRef = useRef<SimMover | null>(null);
  const targetRef = useRef<LatLng | null>(null);
  const onSampleRef = useRef(onSample);
  onSampleRef.current = onSample;

  const stop = useCallback(() => {
    moverRef.current?.stop();
    moverRef.current = null;
    setActive(false);
    setPaused(false);
    setDemoAutoActive(false);
    setDirectionMode('toward');
  }, []);

  const ensureStart = useCallback(
    (initialSpeed = speedMps, initialAccuracy = accuracyM) => {
      if (!provinceId) return null;
      const startInfo = getSimStartPoint(provinceId);
      if (!startInfo) return null;
      moverRef.current?.stop();
      targetRef.current = startInfo.target;
      const mover = new SimMover(
        {
          start: { lat: startInfo.lat, lng: startInfo.lng },
          headingDeg: startInfo.headingDeg,
          speedMps: initialSpeed,
          accuracyM: initialAccuracy,
          tickMs: 500,
        },
        (sample) => onSampleRef.current(sample)
      );
      moverRef.current = mover;
      return mover;
    },
    [provinceId, speedMps, accuracyM]
  );

  const start = useCallback(() => {
    const mover = ensureStart(speedMps, accuracyM);
    if (!mover) return;
    setActive(true);
    setPaused(false);
    setDemoAutoActive(false);
    setDirectionMode('toward');
    mover.start();
  }, [ensureStart, speedMps, accuracyM]);

  const startDemo2Min = useCallback(() => {
    const demoSpeed = 24;
    const demoAcc = 10;
    setSpeedMps(demoSpeed);
    setAccuracyM(demoAcc);
    const mover = ensureStart(demoSpeed, demoAcc);
    if (!mover) return;
    setActive(true);
    setPaused(false);
    setDemoAutoActive(true);
    setDirectionMode('toward');
    mover.start();
  }, [ensureStart]);

  const togglePause = useCallback(() => {
    const mover = moverRef.current;
    if (!mover) return;
    if (mover.paused) {
      mover.setSpeed(speedMps > 0 ? speedMps : 20);
      mover.resume();
      setPaused(false);
      setDirectionMode('toward');
    } else {
      mover.pause();
      setPaused(true);
      setDemoAutoActive(false);
      setDirectionMode('paused');
    }
  }, [speedMps]);

  const headToward = useCallback((customTarget?: LatLng) => {
    const mover = moverRef.current;
    const target = customTarget ?? targetRef.current;
    if (!mover || !target) return;
    mover.headToward(target);
    if (mover.paused) {
      mover.setSpeed(speedMps > 0 ? speedMps : 20);
      mover.resume();
      setPaused(false);
    }
    setDirectionMode('toward');
  }, [speedMps]);

  const headAway = useCallback((customTarget?: LatLng) => {
    const mover = moverRef.current;
    const target = customTarget ?? targetRef.current;
    if (!mover || !target) return;
    mover.headAwayFrom(target);
    if (mover.paused) {
      mover.setSpeed(speedMps > 0 ? speedMps : 20);
      mover.resume();
      setPaused(false);
    }
    setDemoAutoActive(false);
    setDirectionMode('away');
  }, [speedMps]);

  const headLateral = useCallback((customTarget?: LatLng) => {
    const mover = moverRef.current;
    const target = customTarget ?? targetRef.current;
    if (!mover || !target) return;
    mover.headTangential(target);
    if (mover.paused) {
      mover.setSpeed(speedMps > 0 ? speedMps : 20);
      mover.resume();
      setPaused(false);
    }
    setDemoAutoActive(false);
    setDirectionMode('lateral');
  }, [speedMps]);

  const turnBy = useCallback((deltaDeg: number) => {
    const mover = moverRef.current;
    if (!mover) return;
    mover.turn(deltaDeg);
    setDemoAutoActive(false);
    setDirectionMode('lateral');
  }, []);

  const changeSpeed = useCallback((nextSpeed: number) => {
    setSpeedMps(nextSpeed);
    moverRef.current?.setSpeed(nextSpeed);
  }, []);

  const changeAccuracy = useCallback((nextAcc: number) => {
    setAccuracyM(nextAcc);
    moverRef.current?.setAccuracy(nextAcc);
  }, []);

  const resetPosition = useCallback(() => {
    const mover = ensureStart(speedMps, accuracyM);
    if (!mover) return;
    setActive(true);
    setPaused(false);
    setDemoAutoActive(false);
    setDirectionMode('toward');
    mover.start();
  }, [ensureStart, speedMps, accuracyM]);

  const moveTo = useCallback((pos: LatLng) => {
    if (!moverRef.current) return;
    moverRef.current.setPosition(pos);
  }, []);

  const pauseForDemoTarget = useCallback(() => {
    if (moverRef.current && demoAutoActive) {
      moverRef.current.pause();
      setPaused(true);
      setDemoAutoActive(false);
      setDirectionMode('paused');
    }
  }, [demoAutoActive]);

  // Hidden tab: pause the mover (never keep "moving" unseen, never
  // auto-resume on return — the student resumes explicitly).
  useEffect(() => {
    const pauseHidden = () => {
      const mover = moverRef.current;
      if (!mover || mover.paused) return;
      mover.pause();
      setPaused(true);
      setDemoAutoActive(false);
      setDirectionMode('paused');
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pauseHidden();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', pauseHidden);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', pauseHidden);
    };
  }, []);

  useEffect(() => {
    stop();
  }, [provinceId, stop]);

  useEffect(() => stop, [stop]);

  return {
    active,
    paused,
    directionMode,
    speedMps,
    accuracyM,
    demoAutoActive,
    start,
    startDemo2Min,
    stop,
    togglePause,
    headToward,
    headAway,
    headLateral,
    turnBy,
    changeSpeed,
    changeAccuracy,
    resetPosition,
    moveTo,
    pauseForDemoTarget,
  };
}

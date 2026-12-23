import { useCallback, useEffect, useRef, useState } from 'react';
import type { AlertResult, FamilyEvent, FamilyOptIn, HazardZone, LatLng, PositionSample } from '../types';
import { AlertEngine, createOffResult, shouldUpdateCurrentFix } from '../lib/alertEngine';

/**
 * Last usable fix shown as the student marker. `stale` is true when newer
 * data was gray (bad accuracy / NaN / unconfirmed teleport) or the GPS
 * watchdog fired: pos is then the last known position, not a current one,
 * and headingDeg is cleared so no direction arrow implies live movement.
 * StudentMarker renders `stale` as a "VỊ TRÍ CŨ" badge with the fix time
 * (App passes stale + timestampMs through).
 */
export interface CurrentFix {
  pos: LatLng;
  accuracyM: number | null;
  headingDeg: number | null;
  source: 'gps' | 'simulation';
  timestampMs: number;
  stale: boolean;
}

interface UseAlertEngineOptions {
  zones: HazardZone[];
  optIn: FamilyOptIn;
  isTracking: boolean;
}

export function useAlertEngine({ zones, optIn, isTracking }: UseAlertEngineOptions) {
  const engineRef = useRef<AlertEngine>(new AlertEngine(zones));
  const optInRef = useRef<FamilyOptIn>(optIn);
  optInRef.current = optIn;
  const lastSampleSourceRef = useRef<PositionSample['source'] | null>(null);

  const [alert, setAlert] = useState<AlertResult>(() => createOffResult());
  const [currentFix, setCurrentFix] = useState<CurrentFix | null>(null);
  const [familyEvents, setFamilyEvents] = useState<FamilyEvent[]>([]);

  // Update zones without losing engine state structure, or reset when province changes
  const zoneKey = zones.map((z) => z.id).join('|');
  useEffect(() => {
    engineRef.current.setZones(zones);
    engineRef.current.reset();
    lastSampleSourceRef.current = null;
    setAlert(createOffResult());
    setCurrentFix(null);
    setFamilyEvents([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoneKey]);

  const markFixStale = useCallback(() => {
    setCurrentFix((prev) =>
      prev && (!prev.stale || prev.headingDeg !== null)
        ? { ...prev, stale: true, headingDeg: null }
        : prev
    );
  }, []);

  const handleSample = useCallback(
    (sample: PositionSample) => {
      lastSampleSourceRef.current = sample.source;
      const result = engineRef.current.processSample(sample, optInRef.current, Date.now());
      setAlert(result);
      // The marker only ever moves on a usable fix. Gray samples (accuracy
      // <= 0 / too poor, stale, NaN coords, unconfirmed teleport) and
      // out-of-order samples keep the last known position, flagged stale.
      if (shouldUpdateCurrentFix(sample, result)) {
        setCurrentFix({
          pos: { lat: sample.lat, lng: sample.lng },
          accuracyM: sample.accuracyM,
          headingDeg: result.headingDeg,
          source: sample.source,
          timestampMs: sample.timestampMs,
          stale: false,
        });
      } else if (result.level === 'UNKNOWN_GRAY') {
        markFixStale();
      }
      if (result.familyEvent) {
        setFamilyEvents((prev) => [result.familyEvent!, ...prev]);
      }
    },
    [markFixStale]
  );

  const resetAll = useCallback(() => {
    engineRef.current.reset();
    lastSampleSourceRef.current = null;
    setAlert(createOffResult());
    setCurrentFix(null);
  }, []);

  const clearFamilyEvents = useCallback(() => {
    setFamilyEvents([]);
  }, []);

  const acknowledgeEvent = useCallback((occurredAt: string) => {
    setFamilyEvents((prev) =>
      prev.map((ev) => (ev.occurredAt === occurredAt ? { ...ev, acknowledged: true } : ev))
    );
  }, []);

  // Watchdog every 5s: real-GPS silence > 60s → UNKNOWN_GRAY. A paused
  // simulation emits nothing by design and must keep its paused level, so
  // the watchdog never applies while the last sample source is simulation
  // (the engine enforces the same rule on its last usable fix).
  useEffect(() => {
    if (!isTracking) return;
    const timer = setInterval(() => {
      if (lastSampleSourceRef.current === 'simulation') return;
      const stale = engineRef.current.checkStale(Date.now(), optInRef.current);
      if (stale) {
        setAlert(stale);
        markFixStale();
        if (stale.familyEvent) {
          setFamilyEvents((prev) => [stale.familyEvent!, ...prev]);
        }
      }
    }, 5_000);
    return () => clearInterval(timer);
  }, [isTracking, markFixStale]);

  return {
    alert,
    currentFix,
    familyEvents,
    handleSample,
    resetAll,
    clearFamilyEvents,
    acknowledgeEvent,
  };
}

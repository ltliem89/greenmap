import { useCallback, useEffect, useRef, useState } from 'react';
import type { AlertResult, FamilyEvent, FamilyOptIn, HazardZone, LatLng, PositionSample } from '../types';
import { AlertEngine, createOffResult } from '../lib/alertEngine';

interface UseAlertEngineOptions {
  zones: HazardZone[];
  optIn: FamilyOptIn;
  isTracking: boolean;
}

export function useAlertEngine({ zones, optIn, isTracking }: UseAlertEngineOptions) {
  const engineRef = useRef<AlertEngine>(new AlertEngine(zones));
  const optInRef = useRef<FamilyOptIn>(optIn);
  optInRef.current = optIn;

  const [alert, setAlert] = useState<AlertResult>(() => createOffResult());
  const [currentFix, setCurrentFix] = useState<{ pos: LatLng; accuracyM: number | null; headingDeg: number | null; source: 'gps' | 'simulation' } | null>(null);
  const [familyEvents, setFamilyEvents] = useState<FamilyEvent[]>([]);

  // Update zones without losing engine state structure, or reset when province changes
  const zoneKey = zones.map((z) => z.id).join('|');
  useEffect(() => {
    engineRef.current.setZones(zones);
    engineRef.current.reset();
    setAlert(createOffResult());
    setCurrentFix(null);
    setFamilyEvents([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoneKey]);

  const handleSample = useCallback((sample: PositionSample) => {
    const result = engineRef.current.processSample(sample, optInRef.current, Date.now());
    setAlert(result);
    if (result.level !== 'UNKNOWN_GRAY' || (result.accuracyM !== null && sample.lat !== undefined)) {
      setCurrentFix({
        pos: { lat: sample.lat, lng: sample.lng },
        accuracyM: sample.accuracyM,
        headingDeg: result.headingDeg,
        source: sample.source,
      });
    }
    if (result.familyEvent) {
      setFamilyEvents((prev) => [result.familyEvent!, ...prev]);
    }
  }, []);

  const resetAll = useCallback(() => {
    engineRef.current.reset();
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

  // Watchdog every 5s when tracking is active: stale fix > 60s → UNKNOWN_GRAY
  useEffect(() => {
    if (!isTracking) return;
    const timer = setInterval(() => {
      const stale = engineRef.current.checkStale(Date.now(), optInRef.current);
      if (stale) {
        setAlert(stale);
        if (stale.familyEvent) {
          setFamilyEvents((prev) => [stale.familyEvent!, ...prev]);
        }
      }
    }, 5_000);
    return () => clearInterval(timer);
  }, [isTracking]);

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

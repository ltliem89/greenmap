import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, ArrowRightLeft } from 'lucide-react';
import { AlertEngine, LEVEL_COPY, LEVEL_RANK } from '../lib/alertEngine';
import { destinationPoint } from '../lib/geo';
import type { AlertResult, HazardZone } from '../types';
import { buildReasonStrip } from './AlertPanel';

const ZONE_CENTER = { lat: 21.95, lng: 106.62 };
const ZONE_RADIUS_M = 1000;
const DEMO_ZONE: HazardZone = {
  id: 'DEMO-3G',
  name: 'Vùng mẫu 1 km (MÔ PHỎNG)',
  kind: 'circle',
  center: ZONE_CENTER,
  radiusM: ZONE_RADIUS_M,
  uncertaintyM: 200,
  isSimulation: true,
};

interface GhostMeta {
  id: 'A' | 'B' | 'C';
  name: string;
  desc: string;
  color: string;
  startBearingFromCenter: number;
  headingDeg: number;
}

const GHOST_BASE: GhostMeta[] = [
  { id: 'A', name: 'Học sinh A', desc: 'Đi thẳng vào vùng', color: '#dc2626', startBearingFromCenter: 180, headingDeg: 0 },
  { id: 'B', name: 'Học sinh B', desc: 'Đi ngang tiếp tuyến', color: '#d97706', startBearingFromCenter: 270, headingDeg: 0 },
  { id: 'C', name: 'Học sinh C', desc: 'Đi rời xa vùng', color: '#2563eb', startBearingFromCenter: 0, headingDeg: 0 },
];

interface GhostSnap {
  meta: GhostMeta;
  x: number;
  y: number;
  headingDeg: number;
  alert: AlertResult;
  distanceM: number;
}

function projectToSvg(lat: number, lng: number): { x: number; y: number } {
  // Center = (160, 120), 1 m ~ 0.032 px (so 2500m edge + 1000m radius = 3500m -> 112px)
  const scale = 0.031;
  const dyM = (lat - ZONE_CENTER.lat) * 111_320;
  const dxM = (lng - ZONE_CENTER.lng) * 111_320 * Math.cos((ZONE_CENTER.lat * Math.PI) / 180);
  return { x: 160 + dxM * scale, y: 120 - dyM * scale };
}

/**
 * Interactive 3-ghost stage ("Cùng 1,5 km — ba hướng đi, một thẻ").
 * Feeds 3 real AlertEngine instances so students see direction filtering live.
 */
export const ThreeGhostDemo: React.FC = () => {
  const [stepCount, setStepCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [turnBInward, setTurnBInward] = useState(false);
  const [snaps, setSnaps] = useState<GhostSnap[]>([]);

  const enginesRef = useRef<Record<'A' | 'B' | 'C', AlertEngine>>({
    A: new AlertEngine([DEMO_ZONE]),
    B: new AlertEngine([DEMO_ZONE]),
    C: new AlertEngine([DEMO_ZONE]),
  });
  const posRef = useRef<Record<'A' | 'B' | 'C', { lat: number; lng: number }>>({
    A: destinationPoint(ZONE_CENTER, 180, ZONE_RADIUS_M + 1500),
    B: destinationPoint(ZONE_CENTER, 270, ZONE_RADIUS_M + 1500),
    C: destinationPoint(ZONE_CENTER, 0, ZONE_RADIUS_M + 1500),
  });
  const simTimeRef = useRef(1_700_000_000_000);

  const runTick = useCallback((bInward: boolean) => {
    simTimeRef.current += 2000;
    const speedMps = 4;
    const moveStepM = 45;

    const nextSnaps: GhostSnap[] = GHOST_BASE.map((meta) => {
      const heading = meta.id === 'B' && bInward ? 90 : meta.headingDeg;
      const cur = posRef.current[meta.id];
      const next = destinationPoint(cur, heading, moveStepM);
      posRef.current[meta.id] = next;

      const alert = enginesRef.current[meta.id].processSample(
        {
          lat: next.lat,
          lng: next.lng,
          accuracyM: 10,
          speedMps,
          headingDeg: heading,
          timestampMs: simTimeRef.current,
          source: 'simulation',
        },
        { familyOptInStudent: true, familyOptInFamily: true },
        simTimeRef.current
      );

      const svgPt = projectToSvg(next.lat, next.lng);
      return {
        meta: meta.id === 'B' ? { ...meta, desc: bInward ? 'Đang quay B vào vùng!' : 'Đi ngang tiếp tuyến' } : meta,
        x: Math.max(12, Math.min(308, svgPt.x)),
        y: Math.max(12, Math.min(228, svgPt.y)),
        headingDeg: heading,
        alert,
        distanceM: Math.round(alert.distanceM ?? 1500),
      };
    });

    setSnaps(nextSnaps);
    setStepCount((c) => c + 1);
  }, []);

  const resetDemo = useCallback(() => {
    setRunning(false);
    setTurnBInward(false);
    setStepCount(0);
    enginesRef.current = {
      A: new AlertEngine([DEMO_ZONE]),
      B: new AlertEngine([DEMO_ZONE]),
      C: new AlertEngine([DEMO_ZONE]),
    };
    posRef.current = {
      A: destinationPoint(ZONE_CENTER, 180, ZONE_RADIUS_M + 1500),
      B: destinationPoint(ZONE_CENTER, 270, ZONE_RADIUS_M + 1500),
      C: destinationPoint(ZONE_CENTER, 0, ZONE_RADIUS_M + 1500),
    };
    simTimeRef.current = 1_700_000_000_000;

    // Seed 4 samples (1 baseline + 3 moving at ~4 m/s) so A reaches 3/3 WARN immediately while B and C stay suppressed
    for (let i = 0; i < 4; i++) {
      simTimeRef.current += 2000;
      const seeded: GhostSnap[] = GHOST_BASE.map((meta) => {
        const prev = posRef.current[meta.id];
        const next = i === 0 ? prev : destinationPoint(prev, meta.headingDeg, 8);
        posRef.current[meta.id] = next;
        const alert = enginesRef.current[meta.id].processSample(
          {
            lat: next.lat,
            lng: next.lng,
            accuracyM: 10,
            speedMps: 4,
            headingDeg: meta.headingDeg,
            timestampMs: simTimeRef.current,
            source: 'simulation',
          },
          { familyOptInStudent: true, familyOptInFamily: true },
          simTimeRef.current
        );
        const svgPt = projectToSvg(next.lat, next.lng);
        return { meta, x: svgPt.x, y: svgPt.y, headingDeg: meta.headingDeg, alert, distanceM: Math.round(alert.distanceM ?? 1500) };
      });
      if (i === 3) setSnaps(seeded);
    }
  }, []);

  useEffect(() => {
    resetDemo();
  }, [resetDemo]);

  useEffect(() => {
    if (!running) return;
    if (stepCount >= 18) {
      setRunning(false);
      return;
    }
    const id = window.setInterval(() => runTick(turnBInward), 450);
    return () => window.clearInterval(id);
  }, [running, stepCount, turnBInward, runTick]);

  const warnCount = snaps.filter((s) => LEVEL_RANK[s.alert.level] >= LEVEL_RANK.WARN).length;

  return (
    <section
      aria-label="So sánh 3 học sinh cùng cách mép 1,5 km"
      data-testid="three-ghost-demo"
      className="space-y-3 rounded-2xl border border-[#dfcfb2] bg-[#fffdf7] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[#4a2c14] sm:text-base">
            Cùng 1,5 km — ba hướng đi, {warnCount} thẻ (kịch bản dựng sẵn)
          </h2>
          <p className="mt-0.5 text-xs text-[#6b4423]">
            Chạy trực tiếp qua bộ luật <strong>AlertEngine</strong>: vùng thường chỉ nhìn khoảng cách sẽ báo cả 3 bạn, còn GreenMap lọc theo hướng tiếp cận.
          </p>
        </div>
        <div className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold tabular-nums text-white">
          Geofence khoảng cách: 3 thẻ — GreenMap: {warnCount} thẻ
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* SVG Schematic Radar */}
        <div className="md:col-span-6">
          <svg viewBox="0 0 320 240" className="w-full rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label="Sơ đồ 3 học sinh A, B, C quanh vùng mô phỏng">
            {/* Hysteresis ring 2.2 km */}
            <circle cx="160" cy="120" r={99} fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
            <text x="160" y="18" textAnchor="middle" fontSize="12" fill="#64748b">Đệm hạ 2,2 km</text>
            {/* Warn ring 2.0 km */}
            <circle cx="160" cy="120" r={93} fill="none" stroke="#ea580c" strokeWidth="1.2" strokeDasharray="6 3" opacity="0.6" />
            {/* 1.5 km start dashed guide */}
            <circle cx="160" cy="120" r={77.5} fill="none" stroke="#cbd5e1" strokeWidth="1" />
            {/* Hazard core 1.0 km */}
            <circle cx="160" cy="120" r={31} fill="#ef4444" fillOpacity="0.22" stroke="#b91c1c" strokeWidth="2" strokeDasharray="5 3" />
            <text x="160" y="123" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#7f1d1d">Vùng mẫu</text>

            {/* Ghosts */}
            {snaps.map((s) => {
              const rad = ((s.headingDeg - 90) * Math.PI) / 180;
              const tx = s.x + Math.cos(rad) * 18;
              const ty = s.y + Math.sin(rad) * 18;
              const isWarn = LEVEL_RANK[s.alert.level] >= LEVEL_RANK.WARN;
              return (
                <g key={s.meta.id}>
                  <line x1={s.x} y1={s.y} x2={tx} y2={ty} stroke={s.meta.color} strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx={s.x} cy={s.y} r={isWarn ? 11 : 9} fill={isWarn ? s.meta.color : '#ffffff'} stroke={s.meta.color} strokeWidth="2.5" />
                  <text x={s.x} y={s.y + 3.5} textAnchor="middle" fontSize="12" fontWeight="bold" fill={isWarn ? '#ffffff' : s.meta.color}>
                    {s.meta.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Readout per ghost */}
        <div className="flex flex-col justify-between gap-2 md:col-span-6">
          <div className="space-y-2">
            {snaps.map((s) => {
              const meta = LEVEL_COPY[s.alert.level];
              const isWarn = LEVEL_RANK[s.alert.level] >= LEVEL_RANK.WARN;
              return (
                <div
                  key={s.meta.id}
                  className={`rounded-xl border p-2.5 text-xs ${
                    isWarn ? 'border-[#c2410c] bg-[#fff7ed] text-[#431407]' : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.meta.color }} />
                      {s.meta.name} · {s.meta.desc}
                    </span>
                    <span className="tabular-nums">{meta.icon} {meta.shortLabel}</span>
                  </div>
                  <p className="mt-1 break-words font-mono text-xs tabular-nums opacity-85">
                    {buildReasonStrip(s.alert)}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex min-h-[44px] min-w-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 break-words rounded-xl bg-slate-900 px-3 py-2 text-center text-xs font-bold text-white hover:bg-slate-800"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {running ? 'Tạm dừng' : 'Chạy thử'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTurnBInward((v) => !v);
                if (!running) runTick(!turnBInward);
              }}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 break-words rounded-xl border border-amber-500 bg-amber-50 px-3 py-2 text-center text-xs font-bold text-amber-950 hover:bg-amber-100"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {turnBInward ? 'Cho B đi ngang' : 'Quay B hướng vào'}
            </button>
            <button
              type="button"
              onClick={resetDemo}
              aria-label="Đặt lại sân khấu 3 học sinh"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

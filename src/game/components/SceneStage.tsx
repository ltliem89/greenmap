import type { CSSProperties, ReactNode } from 'react';
import type { HazardKind } from '../gameTypes';
import './scene.css';

/**
 * Cảnh động SVG/CSS thuần cho 10 nguy cơ GreenMap (làn C).
 * - intensity 0..1: cao = hậu quả nặng hơn (nước cao, trượt xa, tuyết dày, lún sâu, mặn lan xa).
 * - Nhân vật luôn ở vị trí quan sát an toàn, không dạy ngược; không mũi tên/vạch "an toàn".
 * - Hotspot mọi nút giống hệt nhau trước chạm (không lộ đáp án — P0), aria không lộ label.
 * - Hạt deterministic (theo chỉ số, không Math.random), ≤40/cảnh; reduced-motion ở scene.css.
 */
export interface SceneHotspot { id: string; x: number; y: number; tapped: boolean; label: string | null }
export interface SceneStageProps {
  hazard: HazardKind; provinceName?: string; intensity?: number; mini?: boolean;
  hotspots?: SceneHotspot[]; onHotspot?: (id: string) => void; caption?: string;
}

const clamp01 = (v: number | undefined): number =>
  v === undefined || Number.isNaN(v) ? 0.45 : Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tr = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });
const rot = (deg: number): CSSProperties => ({ transform: `rotate(${deg}deg)` });
const scl = (x: number, y = x): CSSProperties => ({ transform: `scale(${x}, ${y})` });

/* ---------- hạt deterministic ---------- */
const RAIN = Array.from({ length: 40 }, (_, i) => ({
  x: (i * 197 + 23) % 800, y: (i * 89) % 120, d: -(i % 12) * 0.14, len: 16 + (i % 4) * 5,
}));
const SNOW = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 173 + 31) % 800, y: (i * 71) % 110, d: -(i % 14) * 0.42, r: 2.4 + (i % 3) * 1.1,
}));
const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 211 + 47) % 760 + 20, y: 300 + ((i * 53) % 120), d: -(i % 9) * 0.34, s: 0.7 + (i % 3) * 0.35,
}));
const DUST = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 239 + 60) % 760 + 20, y: 330 + ((i * 41) % 90), d: -(i % 8) * 0.7, r: 7 + (i % 4) * 4,
}));

function Rain({ t, n = 40 }: { t: number; n?: number }) {
  const count = Math.round(lerp(6, n, t));
  return (
    <g className="gm-scene-rain" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      {RAIN.slice(0, count).map((p, i) => (
        <line key={i} x1={p.x} y1={p.y} x2={p.x - 6} y2={p.y + p.len} style={{ animationDelay: `${p.d}s` }} />
      ))}
    </g>
  );
}
function Snow({ t }: { t: number }) {
  const count = Math.round(lerp(8, 36, t));
  return (
    <g className="gm-scene-snow" fill="#ffffff" aria-hidden="true">
      {SNOW.slice(0, count).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} style={{ animationDelay: `${p.d}s` }} />
      ))}
    </g>
  );
}
function Sparkles({ t, yShift = 0 }: { t: number; yShift?: number }) {
  const count = Math.round(lerp(4, 22, t));
  return (
    <g className="gm-scene-sparkle" fill="#ffffff" aria-hidden="true" transform={`translate(0 ${yShift})`}>
      {SPARKS.slice(0, count).map((p, i) => (
        <path key={i} style={{ animationDelay: `${p.d}s` }}
          d={`M${p.x} ${p.y - 7 * p.s} L${p.x + 2.4 * p.s} ${p.y - 2.4 * p.s} L${p.x + 7 * p.s} ${p.y} L${p.x + 2.4 * p.s} ${p.y + 2.4 * p.s} L${p.x} ${p.y + 7 * p.s} L${p.x - 2.4 * p.s} ${p.y + 2.4 * p.s} L${p.x - 7 * p.s} ${p.y} L${p.x - 2.4 * p.s} ${p.y - 2.4 * p.s} Z`} />
      ))}
    </g>
  );
}
function Dust({ t }: { t: number }) {
  const count = Math.round(lerp(4, 16, t));
  return (
    <g className="gm-scene-dust" fill="#d6c7a8" aria-hidden="true">
      {DUST.slice(0, count).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} style={{ animationDelay: `${p.d}s` }} />
      ))}
    </g>
  );
}
function Clouds({ dark = 0, y = 52 }: { dark?: number; y?: number }) {
  const fill = dark > 0.6 ? '#94a3b8' : dark > 0.3 ? '#b6c2cf' : '#f1f5f9';
  return (
    <g className="gm-scene-cloud" fill={fill} opacity={lerp(0.75, 0.98, dark)} aria-hidden="true">
      <ellipse cx="150" cy={y} rx="86" ry="24" /><ellipse cx="205" cy={y - 14} rx="58" ry="22" />
      <ellipse cx="520" cy={y - 8} rx="96" ry="25" /><ellipse cx="585" cy={y - 22} rx="60" ry="22" />
      <ellipse cx="730" cy={y + 16} rx="66" ry="19" />
    </g>
  );
}
/** Mặt nước sóng đôi: khối dâng bằng translateY theo intensity (cha truyền style). */
function WaterBody({ y, fill = '#6489a6', fill2 = '#5e8fb0', opacity = 0.92 }: { y: number; fill?: string; fill2?: string; opacity?: number }) {
  const wave = (yy: number) =>
    `M-80 ${yy} q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V470 H-80 Z`;
  return (
    <g opacity={opacity}>
      <path className="gm-scene-wave-a" d={wave(y)} fill={fill} />
      <path className="gm-scene-wave-b" d={wave(y + 12)} fill={fill2} opacity="0.7" />
    </g>
  );
}
function Tree({ x, y, s = 1, lean = 0, leaf = '#4f6d5a', bare = false }: { x: number; y: number; s?: number; lean?: number; leaf?: string; bare?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lean)}>
        <path d="M0 0 L-3 -44 M0 -26 L-16 -42 M0 -32 L15 -48" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" fill="none" />
        {!bare && (<>
          <circle cx="-17" cy="-52" r="19" fill={leaf} /><circle cx="16" cy="-58" r="21" fill={leaf} />
          <circle cx="0" cy="-72" r="23" fill={leaf} opacity="0.92" />
        </>)}
      </g>
    </g>
  );
}
function House({ x, y, s = 1, wall = '#f8fafc', roof = '#b45309', lean = 0, stilts = false }:
  { x: number; y: number; s?: number; wall?: string; roof?: string; lean?: number; stilts?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lean)}>
        {stilts && <path d="M-34 0 V34 M34 0 V34 M0 0 V34" stroke="#6d5640" strokeWidth="6" />}
        <rect x="-46" y="-58" width="92" height="58" rx="4" fill={wall} stroke="#94a3b8" strokeWidth="2" />
        <path d="M-56 -56 L0 -92 L56 -56 Z" fill={roof} />
        <rect x="-11" y="-38" width="22" height="38" rx="3" fill="#475569" />
        <rect x="-36" y="-46" width="17" height="17" rx="2" fill="#93c5fd" stroke="#64748b" strokeWidth="1.6" />
        <rect x="20" y="-46" width="17" height="17" rx="2" fill="#93c5fd" stroke="#64748b" strokeWidth="1.6" />
      </g>
    </g>
  );
}

/* Nhân vật học sinh dùng chung: 3 biến thể da/tóc/áo theo hazard, tư thế theo intensity.
   Luôn đứng chỗ quan sát an toàn; intensity cao -> lùi nhẹ, tay giơ, miệng "o" lo lắng. */
const STUDENT_VARIANTS = [
  { skin: '#c68863', hair: '#1e293b', shirt: '#f8fafc', pack: '#c40000', pants: '#334155', bun: false },
  { skin: '#a9714b', hair: '#0f172a', shirt: '#fef3c7', pack: '#b44c00', pants: '#475569', bun: true },
  { skin: '#e0ac82', hair: '#3e2723', shirt: '#e0f2fe', pack: '#7c3aed', pants: '#334155', bun: true },
  { skin: '#8d5a3b', hair: '#1e293b', shirt: '#dcfce7', pack: '#0f766e', pants: '#3f3f46', bun: false },
] as const;
function Student({ x, y, t, variant = 0, flip = false, umbrella = false, coat = false, s = 1 }:
  { x: number; y: number; t: number; variant?: number; flip?: boolean; umbrella?: boolean; coat?: boolean; s?: number }) {
  const v = STUDENT_VARIANTS[variant % STUDENT_VARIANTS.length];
  const worried = t > 0.68, back = lerp(0, -14, Math.max(0, t - 0.55) / 0.45);
  const armDeg = worried ? -118 : t > 0.35 ? -52 : -18; // tay chỉ/giữ ba lô -> giơ lên khi lo
  return (
    <g transform={`translate(${x + (flip ? -back : back)} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={coat && t > 0.5 ? 'gm-scene-shiver' : 'gm-scene-bob'}>
        {umbrella && (<g>
          <path d="M-40 -128 A44 44 0 0 1 48 -128 Z" fill="#0f766e" />
          <path d="M4 -128 V-72" stroke="#334155" strokeWidth="3.4" strokeLinecap="round" />
        </g>)}
        <rect x="-30" y="-84" width="17" height="40" rx="7" fill={v.pack} />{/* ba lô */}
        <path d="M-6 -38 L-9 0 M10 -38 L14 0" stroke={v.pants} strokeWidth="10" strokeLinecap="round" />
        <path d="M-16 0 h13 M7 0 h14" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        <rect x="-17" y="-88" width="36" height="54" rx="11" fill={coat ? '#c40000' : v.shirt} stroke="#94a3b8" strokeWidth="2" />
        {coat && <path d="M1 -88 V-36" stroke="#7f1d1d" strokeWidth="3" />}
        <g className="gm-scene-anim" style={{ transform: `rotate(${armDeg}deg)`, transformBox: 'fill-box', transformOrigin: '15% 12%' }}>
          <path d="M15 -78 L34 -58" stroke={v.skin} strokeWidth="9" strokeLinecap="round" />
        </g>
        <path d="M-14 -78 L-24 -52" stroke={v.skin} strokeWidth="9" strokeLinecap="round" />
        <circle cx="2" cy="-106" r="19" fill={v.skin} />
        <path d="M-17 -108 A19 19 0 0 1 21 -108 L21 -114 A19 15 0 0 0 -17 -114 Z" fill={v.hair} />
        {v.bun && <circle cx="-16" cy="-120" r="8" fill={v.hair} />}
        <circle cx="10" cy="-104" r="2.4" fill="#1e293b" />
        {worried
          ? <circle cx="12" cy="-94" r="3.4" fill="none" stroke="#7c2d12" strokeWidth="2.2" />
          : <path d="M7 -95 Q12 -91 17 -95" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />}
        {coat && <path d="M-14 -92 h32" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" />}{/* khăn ấm */}
      </g>
    </g>
  );
}
function Crack({ d, t, w = 4 }: { d: string; t: number; w?: number }) {
  return <path className="gm-scene-anim gm-scene-center" d={d} fill="none" stroke="#3e2723" strokeWidth={w}
    strokeLinecap="round" opacity={lerp(0.25, 1, t)} style={scl(lerp(0.45, 1, t))} />;
}

/* ================= 10 CẢNH ================= */
function MountainFlood({ t }: { t: number }): ReactNode {
  const waterY = lerp(0, -62, t); // nước khe dâng ngập cầu tràn -> tràn đường
  return (<>
    <rect width="800" height="450" fill="#dce5ed" /><Clouds dark={t} />
    <path d="M0 450 L0 90 L250 210 L360 320 L360 450 Z" fill="#8b7355" />
    <path d="M0 450 L0 170 L190 270 L300 360 L300 450 Z" fill="#6d5640" opacity="0.85" />
    <path d="M560 450 L800 200 L800 450 Z" fill="#a8b8a2" opacity="0.8" />
    <Tree x={90} y={215} s={0.9} /><Tree x={175} y={262} s={0.75} /><Tree x={700} y={300} />
    {/* khe suối đục chảy xuống */}
    <path d="M120 130 L300 330 L360 450 L250 450 L190 320 Z" fill="#9a6b44" opacity="0.55" />
    <g className="gm-scene-flow" stroke="#e7d8c3" strokeWidth="5" strokeLinecap="round" opacity="0.8">
      <path d="M205 300 l34 26 M255 360 l34 26" />
    </g>
    {/* đường + cầu tràn thấp */}
    <rect x="0" y="372" width="800" height="78" fill="#94a3b8" />
    <rect x="0" y="372" width="800" height="10" fill="#cbd5e1" />
    <path d="M40 412 h90 M210 412 h90 M560 412 h90 M690 412 h80" stroke="#f8fafc" strokeWidth="7" strokeDasharray="2 0" />
    <rect x="300" y="356" width="170" height="18" rx="4" fill="#64748b" />
    <path d="M316 374 v34 M454 374 v34" stroke="#475569" strokeWidth="10" />
    <House x={648} y={348} stilts s={1.05} />
    {/* nước dâng */}
    <g className="gm-scene-anim" style={tr(0, waterY)}>
      <WaterBody y={408} fill="#9a6b44" fill2="#7c5636" opacity={lerp(0.55, 0.94, t)} />
      <g className="gm-scene-flow" stroke="#5d4037" strokeWidth="6" strokeLinecap="round">
        <path d="M330 402 l42 -8 M520 420 l38 -6" />
      </g>
    </g>
    <Student x={598} y={352} t={t} variant={0} umbrella={t > 0.3} />
    <Rain t={t} />
  </>);
}

function Landslide({ t }: { t: number }): ReactNode {
  const slide = lerp(0, 92, Math.max(0, t - 0.25) / 0.75); // mảng đất trượt xuống chân dốc
  return (<>
    <rect width="800" height="450" fill="#e2e8f0" /><Clouds dark={t * 0.85} />
    {/* mặt cắt sườn dốc */}
    <path d="M0 450 L0 110 L330 130 L560 380 L800 380 L800 450 Z" fill="#8b7355" />
    <path d="M0 450 L0 210 L300 225 L500 400 L800 400 L800 450 Z" fill="#6d5640" opacity="0.75" />
    <path d="M0 128 L330 148 L548 380 L500 380 L300 168 L0 150 Z" fill="#4f6d5a" opacity={lerp(0.95, 0.55, t)} />
    {/* rễ cây trong mặt cắt */}
    <g stroke="#3e2723" strokeWidth="3" fill="none" opacity="0.7">
      <path d="M120 140 q-8 34 -22 48 M120 140 q4 36 18 52 M250 150 q-6 32 -20 46 M250 150 q6 34 20 48" />
    </g>
    <Tree x={120} y={142} lean={lerp(0, 15, t)} /><Tree x={252} y={152} s={0.9} lean={lerp(0, 19, t)} />
    <Tree x={398} y={238} s={0.8} lean={lerp(0, 24, t)} />
    {/* vết nứt đỉnh dốc mở dần */}
    <g transform="translate(300 140)"><Crack t={t} w={5} d="M0 0 l16 26 l-10 22 l20 30 l-8 26" /></g>
    <g transform="translate(352 178)"><Crack t={t} w={3.4} d="M0 0 l12 20 l-8 18 l14 22" /></g>
    {/* mảng trượt */}
    <g className="gm-scene-anim" style={tr(slide, slide * 0.72)}>
      <path d="M330 210 L452 322 L420 356 L300 262 Z" fill="#a58e74" stroke="#6d5640" strokeWidth="3" />
      <circle cx="368" cy="278" r="13" fill="#8b7355" /><circle cx="408" cy="314" r="10" fill="#6d5640" />
      <circle cx="338" cy="308" r="8" fill="#b49a7e" />
    </g>
    {/* nước rỉ đục chân dốc + đường mòn bị lấp dần */}
    <ellipse className="gm-scene-anim" cx="575" cy="392" rx={lerp(26, 92, t)} ry="13" fill="#9a6b44" opacity={lerp(0.25, 0.9, t)} />
    <rect x="520" y="380" width="280" height="70" fill="#b49a7e" />
    <path d="M540 418 h240" stroke="#f8fafc" strokeWidth="6" strokeDasharray="26 18" opacity={lerp(1, 0.25, t)} />
    <House x={700} y={380} s={0.95} lean={lerp(0, 2.2, t)} />
    <Student x={628} y={382} t={t} variant={1} flip umbrella={t > 0.45} />
    <Rain t={t} n={30} />
  </>);
}

function Frost({ t }: { t: number }): ReactNode {
  const ice = lerp(0.12, 1, t);
  return (<>
    <rect width="800" height="450" fill={t > 0.55 ? '#c7d8ea' : '#dcebf5'} /><Clouds dark={t * 0.4} y={44} />
    <path d="M-40 450 L240 90 L470 450 Z" fill="#7d94a8" />
    <path d="M300 450 L560 130 L820 450 Z" fill="#93aabd" />
    {/* tuyết phủ đỉnh dày theo intensity */}
    <g className="gm-scene-anim gm-scene-grow" style={scl(lerp(0.55, 1.25, t), lerp(0.5, 1.5, t))} fill="#ffffff">
      <path d="M240 90 L178 172 L214 158 L240 186 L268 156 L304 174 Z" />
      <path d="M560 130 L508 196 L538 184 L560 208 L584 182 L614 198 Z" />
    </g>
    {/* ruộng bậc thang phủ băng */}
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <path d={`M${30 + i * 26} ${348 + i * 34} h${300 - i * 44} l22 26 h-${322 - i * 44} Z`} fill="#a8b8a2" />
        <path className="gm-scene-anim" d={`M${30 + i * 26} ${348 + i * 34} h${300 - i * 44} l10 12 h-${310 - i * 44} Z`}
          fill="#ffffff" opacity={ice} />
      </g>
    ))}
    <rect x="0" y="424" width="800" height="26" fill="#ffffff" opacity={lerp(0.35, 1, t)} />
    <House x={600} y={392} s={1.1} roof="#7c3aed" />
    <path className="gm-scene-anim" d="M546 306 L600 264 L654 306 L640 306 L600 276 L560 306 Z" fill="#ffffff" opacity={ice} />
    {/* khói bếp mỏng dần khi rét sâu */}
    <g className="gm-scene-anim" fill="#f8fafc" opacity={lerp(0.85, 0.25, t)}>
      <circle cx="648" cy="272" r="11" /><circle cx="664" cy="250" r="15" /><circle cx="686" cy="224" r="19" />
    </g>
    <Tree x={462} y={398} bare /><Tree x={712} y={400} s={0.9} bare />
    <g fill="#ffffff" opacity={ice}>
      <circle cx="446" cy="330" r={lerp(3, 10, t)} /><circle cx="480" cy="322" r={lerp(3, 11, t)} />
      <circle cx="698" cy="338" r={lerp(3, 9, t)} /><circle cx="728" cy="330" r={lerp(3, 10, t)} />
    </g>
    {/* chuồng trâu */}
    <g transform="translate(96 392)">
      <rect x="-62" y="-66" width="124" height="66" fill="#b49a7e" stroke="#6d5640" strokeWidth="3" />
      <path d="M-72 -64 L0 -102 L72 -64 Z" fill="#8b7355" />
      <ellipse cx="0" cy="-24" rx="34" ry="19" fill="#475569" />
      <circle cx="38" cy="-34" r="13" fill="#475569" />
      <path d="M30 -46 q-10 -12 -20 -10 M46 -46 q10 -12 20 -10" stroke="#cbd5e1" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M-22 -8 v10 M22 -8 v10" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
    </g>
    {/* chậu nước đóng băng */}
    <ellipse cx="392" cy="424" rx="34" ry="10" fill="#64748b" />
    <ellipse className="gm-scene-anim" cx="392" cy="421" rx={lerp(10, 30, t)} ry="7" fill="#e0f2fe" opacity={ice} />
    <Student x={528} y={398} t={t} variant={2} coat />
    <Snow t={t} />
  </>);
}

function UrbanFlood({ t }: { t: number }): ReactNode {
  const waterY = lerp(0, -74, t);
  return (<>
    <rect width="800" height="450" fill="#dce5ed" /><Clouds dark={t * 0.8} />
    {/* dãy phố */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${58 + i * 118} 0)`}>
        <rect x="-48" y={150 - (i % 2) * 46} width="96" height={220 + (i % 2) * 46} fill={['#fde68a', '#fecaca', '#bfdbfe', '#bbf7d0'][i]} stroke="#94a3b8" strokeWidth="2" />
        {[0, 1, 2].map((r) => [0, 1].map((c) => (
          <rect key={`${r}-${c}`} x={-32 + c * 40} y={172 - (i % 2) * 46 + r * 52} width="24" height="30" rx="3" fill="#93c5fd" stroke="#64748b" strokeWidth="1.6" />
        )))}
      </g>
    ))}
    <rect x="560" y="120" width="110" height="250" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
    <rect x="688" y="176" width="92" height="194" fill="#fde68a" stroke="#94a3b8" strokeWidth="2" />
    {/* kênh bên phải */}
    <path d="M742 450 L800 330 L800 450 Z" fill="#5e8fb0" />
    {/* đường + vỉa hè cao */}
    <rect x="0" y="370" width="800" height="80" fill="#64748b" />
    <rect x="470" y="344" width="330" height="28" fill="#cbd5e1" />
    <path d="M30 414 h80 M160 414 h80 M290 414 h80" stroke="#f8fafc" strokeWidth="7" />
    {/* cống trào ngược */}
    <g transform="translate(238 392)">
      <rect x="-42" y="-8" width="84" height="16" rx="4" fill="#334155" />
      <path d="M-30 -8 v16 M-10 -8 v16 M10 -8 v16 M30 -8 v16" stroke="#94a3b8" strokeWidth="5" />
      <g className="gm-scene-anim" style={scl(1, lerp(0.15, 1.35, t))} >
        <path className="gm-scene-grow" d="M-16 -8 Q0 -52 16 -8 Z" fill="#6489a6" opacity="0.9" />
      </g>
    </g>
    {/* tủ điện thấp + tia lửa biểu tượng khi nước cao (người ở xa) */}
    <g transform="translate(452 372)">
      <rect x="-20" y="-64" width="40" height="64" rx="4" fill="#475569" />
      <path d="M-20 -44 h40" stroke="#f59e0b" strokeWidth="5" />
      <g className="gm-scene-anim" opacity={t > 0.62 ? 1 : 0}>
        <path d="M4 -86 l-12 20 h10 l-8 18 20 -24 h-11 l9 -14 Z" fill="#f59e0b" />
      </g>
    </g>
    {/* xe máy chết máy khi ngập sâu */}
    <g transform="translate(150 392)">
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 7, Math.max(0, t - 0.5) * 2))}>
        <circle cx="-34" cy="18" r="17" fill="none" stroke="#1e293b" strokeWidth="7" />
        <circle cx="40" cy="18" r="17" fill="none" stroke="#1e293b" strokeWidth="7" />
        <path d="M-34 18 L-6 -16 H28 L40 18 M-6 -16 L6 18 M28 -16 l10 -18" fill="none" stroke="#b44c00" strokeWidth="8" strokeLinecap="round" />
        <rect x="-24" y="-26" width="38" height="10" rx="5" fill="#334155" />
      </g>
    </g>
    <g className="gm-scene-anim" style={tr(0, waterY)}>
      <WaterBody y={428} opacity={lerp(0.5, 0.93, t)} />
      <g className="gm-scene-flow" fill="#f8fafc" opacity="0.85">
        <rect x="300" y="420" width="26" height="9" rx="4" /><rect x="90" y="436" width="20" height="8" rx="4" />
      </g>
    </g>
    <Student x={640} y={346} t={t} variant={3} umbrella={t > 0.25} />
    <Rain t={t} n={34} />
  </>);
}

function RiverbankErosion({ t }: { t: number }): ReactNode {
  const undercut = lerp(0.25, 1, t); // hàm ếch khoét sâu
  return (<>
    <rect width="800" height="450" fill="#e6edf2" /><Clouds dark={t * 0.45} />
    {/* sông phải */}
    <rect x="470" y="240" width="330" height="210" fill="#5e8fb0" />
    <g className="gm-scene-anim" style={tr(0, lerp(16, -22, t))}>
      <WaterBody y={258} fill="#7fb0cc" fill2="#5e8fb0" opacity={0.95} />
    </g>
    {/* xoáy chân bờ */}
    <g className="gm-scene-anim gm-scene-center" style={scl(lerp(0.5, 1.35, t))} fill="none" stroke="#e0f2fe" strokeWidth="5" opacity={lerp(0.3, 0.95, t)}>
      <path d="M520 392 a34 13 0 1 1 34 13 a22 8 0 1 0 -22 -8" />
      <path d="M648 420 a28 11 0 1 1 28 11" />
    </g>
    {/* bờ phù sa mặt cắt + hàm ếch */}
    <path d="M0 450 L0 250 L430 250 L486 330 L470 450 Z" fill="#b49a7e" />
    <path d="M0 450 L0 330 L452 330 L470 450 Z" fill="#a58e74" opacity="0.8" />
    <path className="gm-scene-anim gm-scene-grow-r" style={scl(undercut, 1)}
      d="M486 330 L400 352 Q452 392 470 450 L470 372 Q430 350 486 330 Z" fill="#5e8fb0" opacity="0.95" />
    <rect x="0" y="232" width="448" height="20" fill="#4f6d5a" />
    {/* nứt song song mép bờ + mảng sụp */}
    <g transform="translate(372 252)"><Crack t={t} w={4.6} d="M0 0 l-14 24 l12 20 l-16 28" /></g>
    <g className="gm-scene-anim" style={tr(lerp(0, 46, Math.max(0, t - 0.45) / 0.55), lerp(0, 86, Math.max(0, t - 0.45) / 0.55))}>
      <path d="M398 252 L448 252 L486 330 L430 330 Z" fill="#b49a7e" stroke="#8b7355" strokeWidth="3" />
      <path d="M398 252 h50" stroke="#4f6d5a" strokeWidth="10" />
    </g>
    <House x={150} y={234} s={1.05} lean={lerp(0, 3.4, t)} />
    <Tree x={300} y={236} lean={lerp(0, 17, t)} />
    <path d="M20 292 h360" stroke="#8b7355" strokeWidth="4" strokeDasharray="18 14" opacity="0.6" />
    <Student x={238} y={234} t={t} variant={1} />
  </>);
}

function RiceField({ x, y, w, t, yellow }: { x: number; y: number; w: number; t: number; yellow: boolean }) {
  const leaf = yellow ? (t > 0.62 ? '#d9a441' : t > 0.32 ? '#a9b84e' : '#5d9c59') : '#5d9c59';
  const droop = yellow ? lerp(0, 13, t) : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: Math.floor(w / 34) }, (_, i) => (
        <g key={i} transform={`translate(${16 + i * 34} 0)`}>
          <g className="gm-scene-anim gm-scene-lean" style={rot(i % 2 ? droop : -droop * 0.7)}>
            <path d="M0 0 Q-14 -38 -24 -52 M0 0 Q-4 -44 -6 -64 M0 0 Q8 -42 18 -56 M0 0 Q16 -30 28 -38"
              fill="none" stroke={leaf} strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="-6" cy="-66" rx="6" ry="12" fill="#e7c65a" transform="rotate(-14 -6 -66)" />
          </g>
        </g>
      ))}
    </g>
  );
}

function Salinity({ t }: { t: number }): ReactNode {
  const tongue = lerp(0.08, 1, t); // lưỡi mặn lan từ sông qua cống vào ruộng
  return (<>
    <rect width="800" height="450" fill="#e8f0e9" /><Clouds dark={0.12} y={46} />
    <circle cx="716" cy="66" r="34" fill="#fbbf24" opacity="0.9" />
    {/* sông mặn trái */}
    <rect x="0" y="252" width="196" height="198" fill="#4f86a8" />
    <g className="gm-scene-anim" style={tr(0, lerp(10, -26, t))}><WaterBody y={268} fill="#7fb0cc" fill2="#4f86a8" /></g>
    <g fill="#ffffff" opacity="0.9"><circle cx="52" cy="330" r="4" /><circle cx="112" cy="372" r="4" /><circle cx="76" cy="410" r="4" /></g>
    {/* đê + cống */}
    <path d="M196 450 L196 252 L268 252 L292 450 Z" fill="#8b7355" />
    <g transform="translate(232 300)">
      <rect x="-34" y="-58" width="68" height="118" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
      <rect className="gm-scene-anim" x="-24" y={lerp(-6, -44, t)} width="48" height="62" rx="4" fill="#475569" />
      <circle cx="0" cy="-72" r="17" fill="none" stroke="#334155" strokeWidth="6" />
      <path d="M-17 -72 h34 M0 -89 v34" stroke="#334155" strokeWidth="5" />
    </g>
    {/* ruộng lúa phải + mặt đất */}
    <rect x="292" y="330" width="508" height="120" fill="#b49a7e" />
    <rect x="292" y="316" width="508" height="18" fill="#7fae7a" />
    {/* lưỡi mặn dưới đất lan ngang */}
    <g className="gm-scene-anim gm-scene-grow-l" style={scl(tongue, 1)}>
      <path d="M196 386 Q420 356 760 392 L760 436 Q420 452 196 432 Z" fill="#c4b5fd" opacity="0.85" />
      <path d="M196 400 Q420 376 720 404" fill="none" stroke="#7c3aed" strokeWidth="5" strokeDasharray="16 12" opacity="0.75" />
    </g>
    {/* nước mặn tràn mặt ruộng khi cao */}
    <rect className="gm-scene-anim" x="292" y="330" width="508" height="16" fill="#7fb0cc" opacity={lerp(0, 0.75, Math.max(0, t - 0.45) / 0.55)} />
    <RiceField x={330} y={330} w={300} t={t} yellow />
    <House x={706} y={318} s={0.9} roof="#0f766e" />
    {/* chum nước ngọt cạn dần */}
    <g transform="translate(636 392)">
      <path d="M-24 -34 h48 l8 52 q-32 16 -64 0 Z" fill="#b45309" />
      <ellipse className="gm-scene-anim" cx="0" cy={lerp(-24, 2, t)} rx="19" ry="6" fill="#93c5fd" />
    </g>
    <Student x={560} y={318} t={t} variant={2} flip />
    <Sparkles t={t} yShift={-18} />
  </>);
}

function CoastalErosion({ t }: { t: number }): ReactNode {
  const waveY = lerp(26, -34, t), eat = lerp(0.15, 1, t); // sóng cao + bờ bị ăn sâu
  return (<>
    <rect width="800" height="450" fill="#dceef5" /><Clouds dark={t * 0.35} y={48} />
    <circle cx="92" cy="64" r="30" fill="#fbbf24" opacity="0.85" />
    {/* biển phải */}
    <rect x="400" y="226" width="400" height="224" fill="#4f86a8" />
    <g className="gm-scene-anim" style={tr(0, waveY)}>
      <WaterBody y={244} fill="#8fc3dd" fill2="#4f86a8" />
      {/* sóng cuộn vỗ bờ, to theo intensity */}
      <g className="gm-scene-anim gm-scene-grow-r" style={scl(lerp(0.55, 1.45, t), lerp(0.6, 1.5, t))}>
        <path d="M470 300 q-58 -64 8 -92 q54 -22 66 26 q8 34 -28 40 q-30 4 -32 -24" fill="none" stroke="#f0f9ff" strokeWidth="17" strokeLinecap="round" />
      </g>
    </g>
    {/* bãi/bờ cát bị xói lõm */}
    <path d="M0 450 L0 286 L420 286 Q470 340 430 450 Z" fill="#e7d8b8" />
    <path className="gm-scene-anim gm-scene-grow-r" style={scl(eat, 1)}
      d="M420 286 Q486 348 430 450 L470 450 Q520 340 452 286 Z" fill="#4f86a8" opacity="0.9" />
    <rect x="0" y="268" width="436" height="20" fill="#7fae7a" />
    {/* rừng ngập mặn: rễ chùm giữ sóng */}
    {[452, 512, 572].map((x, i) => (
      <g key={x} transform={`translate(${x} ${392 - i * 8})`}>
        <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 9 + i * 3, t))}>
          <path d="M0 -52 L-26 6 M0 -52 L0 8 M0 -52 L26 6 M0 -52 V-96" stroke="#5d4037" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="-24" cy="-104" r="24" fill="#2f7d5b" /><circle cx="22" cy="-110" r="26" fill="#359268" />
          <circle cx="0" cy="-128" r="27" fill="#2f7d5b" />
        </g>
      </g>
    ))}
    <House x={148} y={270} s={1} stilts roof="#0f766e" lean={lerp(0, 2.6, t)} />
    <g transform="translate(330 270)"><Crack t={t} w={4} d="M0 0 l-12 22 l10 18 l-14 24" /></g>
    <Student x={258} y={270} t={t} variant={3} />
    <g className="gm-scene-flow" fill="#ffffff" opacity="0.9">
      <circle cx="640" cy="356" r="6" /><circle cx="700" cy="392" r="5" /><circle cx="606" cy="410" r="5" />
    </g>
  </>);
}

function Subsidence({ t }: { t: number }): ReactNode {
  const sink = lerp(0, 52, t); // mặt đất/nhà/đê lún so với cột mốc cố định
  return (<>
    <rect width="800" height="450" fill="#e6edf2" /><Clouds dark={0.18} y={46} />
    {/* sông phải cao dần tương đối so với đê */}
    <rect x="612" y="238" width="188" height="212" fill="#5e8fb0" />
    <WaterBody y={254} fill="#7fb0cc" fill2="#5e8fb0" />
    {/* tầng đất + nước ngầm tụt */}
    <rect x="0" y="300" width="612" height="150" fill="#a58e74" />
    <rect x="0" y="356" width="612" height="94" fill="#8b7355" />
    <g className="gm-scene-anim" style={tr(0, lerp(0, 34, t))}>
      <path d="M0 392 Q200 372 420 390 T612 386 V450 H0 Z" fill="#6489a6" opacity="0.85" />
    </g>
    {/* khối mặt đất lún: nhà, sân, đê */}
    <g className="gm-scene-anim" style={tr(0, sink)}>
      <rect x="0" y="282" width="612" height="20" fill="#7fae7a" />
      <House x={168} y={284} s={1.12} lean={lerp(0, 4.2, t)} />
      <g transform="translate(212 238)"><Crack t={t} w={3.6} d="M0 0 l14 18 l-10 16 l16 20" /></g>
      <path d="M452 284 L520 226 L588 284 Z" fill="#8b7355" />
      <path d="M452 284 L520 226 L588 284" fill="none" stroke="#4f6d5a" strokeWidth="12" />
      <ellipse className="gm-scene-anim" cx="356" cy="292" rx={lerp(18, 74, t)} ry="9" fill="#6489a6" opacity={lerp(0.15, 0.9, t)} />
      <g transform="translate(330 284)"><Crack t={t} w={3.4} d="M0 0 l22 8 l18 -6 l24 10" /></g>
    </g>
    {/* nước tràn qua đê khi lún sâu */}
    <path className="gm-scene-anim" d="M612 262 Q566 292 548 330 L584 330 Q596 296 628 278 Z"
      fill="#7fb0cc" opacity={lerp(0, 0.92, Math.max(0, t - 0.55) / 0.45)} />
    {/* cột mốc KHÔNG lún để so sánh */}
    <g transform="translate(66 300)">
      <rect x="-9" y="-118" width="18" height="118" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.4" />
      <path d="M-9 -96 h18 M-9 -64 h18 M-9 -32 h18" stroke="#b91c1c" strokeWidth="5" />
      <path d="M-30 0 h60" stroke="#475569" strokeWidth="8" strokeLinecap="round" />
    </g>
    {/* giếng + máy bơm */}
    <g transform="translate(420 284)">
      <rect x="-13" y="-96" width="26" height="96" fill="#94a3b8" />
      <g className="gm-scene-pump"><rect x="-30" y="-132" width="60" height="38" rx="8" fill="#b44c00" /></g>
      <path d="M30 -118 q44 -6 58 26" fill="none" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
      <g className="gm-scene-anim" opacity={lerp(0.25, 1, t)} stroke="#93c5fd" strokeWidth="6" strokeLinecap="round">
        <path d="M92 -86 q10 22 2 44" fill="none" />
      </g>
    </g>
    <Student x={282} y={284} t={t} variant={0} />
  </>);
}

function DroughtSalinity({ t }: { t: number }): ReactNode {
  const sun = lerp(0.75, 1.5, t);
  return (<>
    <rect width="800" height="450" fill={t > 0.55 ? '#fde9c8' : '#eaf2f8'} />
    <g transform="translate(672 92)">
      <g className="gm-scene-anim gm-scene-center" style={scl(sun)}>
        <g className="gm-scene-sunrays" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={Math.cos(a) * 52} y1={Math.sin(a) * 52} x2={Math.cos(a) * 74} y2={Math.sin(a) * 74} />;
          })}
        </g>
        <circle r="42" fill="#fbbf24" stroke="#f59e0b" strokeWidth="4" />
      </g>
    </g>
    {/* đồng khô + kênh cạn trơ đáy */}
    <rect x="0" y="302" width="800" height="148" fill="#d9bd8f" />
    <path d="M0 388 Q260 356 520 384 T800 376 V450 H0 Z" fill="#b49a7e" />
    <path d="M56 420 Q300 392 560 416" fill="none" stroke="#8b7355" strokeWidth="17" strokeLinecap="round" opacity="0.75" />
    <ellipse className="gm-scene-anim" cx="300" cy="410" rx={lerp(120, 26, t)} ry="10" fill="#7fb0cc" opacity={lerp(0.9, 0.25, t)} />
    {/* vết nứt chân chim lan rộng */}
    <g stroke="#6d5640" strokeWidth="3.4" fill="none" strokeLinecap="round">
      <path className="gm-scene-anim" opacity={lerp(0.25, 1, t)} d="M90 348 l38 14 l-20 18 l44 12 M150 336 l14 30 l34 8 M520 344 l40 12 l-18 20 l46 10 M590 332 l12 30 l36 8" />
      <path className="gm-scene-anim" opacity={lerp(0, 1, Math.max(0, t - 0.35) / 0.65)} d="M250 352 l34 16 l-24 14 l40 14 M660 368 l38 12 l-20 18 M120 404 l36 10 l-16 16 M430 404 l38 10 l-18 16" />
    </g>
    <RiceField x={36} y={330} w={240} t={t} yellow />
    <Tree x={742} y={330} s={0.95} bare lean={lerp(0, 6, t)} />
    {/* chum nước lớn: mực hạ theo intensity */}
    <g transform="translate(404 398)">
      <path d="M-52 -92 h104 l14 108 q-66 30 -132 0 Z" fill="#b45309" stroke="#92400e" strokeWidth="3" />
      <ellipse cx="0" cy="-92" rx="52" ry="13" fill="#78350f" />
      <ellipse className="gm-scene-anim" cx="0" cy={lerp(-88, -18, t)} rx={lerp(46, 34, t)} ry="10" fill="#38bdf8" />
      <path d="M-58 -40 h116" stroke="#92400e" strokeWidth="6" opacity="0.6" />
    </g>
    <House x={620} y={330} s={0.92} roof="#b45309" />
    <Student x={512} y={340} t={t} variant={1} flip />
    <Dust t={t} /><Sparkles t={t * 0.8} yShift={26} />
  </>);
}

function TideRainFlood({ t }: { t: number }): ReactNode {
  const tideY = lerp(30, -58, t), innerY = lerp(34, -46, t);
  return (<>
    <rect width="800" height="450" fill="#dce5ed" /><Clouds dark={t} />
    {/* sông triều trái dâng cao */}
    <rect x="0" y="230" width="300" height="220" fill="#4f86a8" />
    <g className="gm-scene-anim" style={tr(0, tideY)}>
      <WaterBody y={252} fill="#8fc3dd" fill2="#4f86a8" />
    </g>
    {/* đê bao + cống + trạm bơm giữa */}
    <path d="M288 450 L356 252 L436 252 L492 450 Z" fill="#8b7355" />
    <path d="M356 252 L436 252" stroke="#4f6d5a" strokeWidth="15" strokeLinecap="round" />
    <g transform="translate(396 356)">
      <rect x="-40" y="-66" width="80" height="132" rx="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
      <rect className="gm-scene-anim" x="-29" y={lerp(-40, 6, t)} width="58" height="58" rx="4" fill="#475569" />
      <circle cx="0" cy="-84" r="16" fill="none" stroke="#334155" strokeWidth="6" />
      <path d="M-16 -84 h32 M0 -100 v32" stroke="#334155" strokeWidth="5" />
    </g>
    <g transform="translate(486 300)">
      <rect x="-38" y="-52" width="76" height="52" rx="7" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.4" />
      <path d="M-46 -50 L0 -84 L46 -50 Z" fill="#7c3aed" />
      <g className="gm-scene-pump"><rect x="-20" y="-38" width="40" height="30" rx="6" fill="#b44c00" /></g>
      <path d="M-38 -14 q-52 10 -66 52" fill="none" stroke="#334155" strokeWidth="9" strokeLinecap="round" />
    </g>
    {/* đồng + nhà phía trong đê, nước mưa úng dâng */}
    <rect x="492" y="330" width="308" height="120" fill="#a58e74" />
    <rect x="492" y="316" width="308" height="16" fill="#7fae7a" />
    <RiceField x={516} y={330} w={170} t={t * 0.7} yellow />
    <House x={716} y={318} s={0.92} stilts roof="#7c3aed" />
    <g className="gm-scene-anim" style={tr(0, innerY)}>
      <path className="gm-scene-wave-a" d="M412 404 q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V470 H412 Z"
        fill="#6489a6" opacity={lerp(0.45, 0.93, t)} />
    </g>
    {/* tràn đê khi triều cực đoan */}
    <path className="gm-scene-anim" d="M356 252 Q410 226 448 262 L428 292 Q396 262 368 278 Z"
      fill="#8fc3dd" opacity={lerp(0, 0.95, Math.max(0, t - 0.68) / 0.32)} />
    <Student x={606} y={318} t={t} variant={2} flip umbrella={t > 0.2} />
    <Rain t={t} />
  </>);
}

const SCENES: Record<HazardKind, (p: { t: number }) => ReactNode> = {
  'mountain-flood': MountainFlood, landslide: Landslide, frost: Frost,
  'urban-flood': UrbanFlood, 'riverbank-erosion': RiverbankErosion, salinity: Salinity,
  'coastal-erosion': CoastalErosion, subsidence: Subsidence,
  'drought-salinity': DroughtSalinity, 'tide-rain-flood': TideRainFlood,
};
const HAZARD_LABEL: Record<HazardKind, string> = {
  'mountain-flood': 'mưa lũ vùng núi, nước khe dâng qua đường',
  landslide: 'sườn dốc nứt, cây nghiêng, đất trượt xuống chân dốc',
  frost: 'băng giá phủ núi, mái nhà và cây',
  'urban-flood': 'phố ngập nước, cống trào ngược',
  'riverbank-erosion': 'bờ sông bị khoét hàm ếch, nứt mép bờ',
  salinity: 'nước mặn lan qua cống vào ruộng lúa',
  'coastal-erosion': 'sóng biển vỗ bờ, rừng ngập mặn chắn sóng',
  subsidence: 'nhà và đê lún xuống so với cột mốc, máy bơm nước ngầm',
  'drought-salinity': 'đồng khô nứt, chum nước cạn dần dưới nắng gắt',
  'tide-rain-flood': 'triều dâng ngoài đê và mưa làm úng trong đồng',
};

export function SceneStage(props: SceneStageProps) {
  const t = clamp01(props.intensity);
  const Scene = SCENES[props.hazard] ?? MountainFlood;
  const levelWord = t < 0.34 ? 'mức nhẹ' : t < 0.68 ? 'mức trung bình' : 'mức nặng';
  return (
    <figure className="gm-scene-wrap" style={{ margin: 0 }}>
      <div className="gm-scene-stage" data-hazard={props.hazard} data-mini={props.mini ? 'true' : undefined}>
        <svg className="gm-scene-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"
          role="img" aria-label={`Cảnh mô phỏng học tập: ${HAZARD_LABEL[props.hazard] ?? ''}, ${levelWord}`}>
          <Scene t={t} />
        </svg>
        <span className="gm-scene-badge">MÔ PHỎNG HỌC TẬP</span>
        {props.provinceName && !props.mini && <span className="gm-scene-province">{props.provinceName}</span>}
        {!props.mini && (props.hotspots ?? []).map((h, i) => {
          const x = Math.min(96, Math.max(4, Number.isNaN(h.x) ? 50 : h.x));
          const y = Math.min(94, Math.max(8, Number.isNaN(h.y) ? 50 : h.y));
          return (
            <button key={h.id} type="button" className="gm-scene-hotspot" data-tapped={h.tapped ? 'true' : 'false'}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-label={h.tapped && h.label ? `Điểm quan sát ${i + 1}: ${h.label}` : `Điểm quan sát ${i + 1}`}
              aria-pressed={h.tapped}
              onClick={() => props.onHotspot?.(h.id)}>
              {/* Không dấu tick khi chạm: trạng thái "đã ghi nhận" trung tính
                  do CSS vẽ (vòng liền + chấm đặc), không phán quyết đúng/sai. */}
              {h.tapped && h.label && (
                <span className="gm-scene-hotspot-label"
                  style={x > 78 ? { left: 'auto', right: 0, transform: 'none' }
                    : x < 22 ? { left: 0, transform: 'none' } : undefined}>
                  {h.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {props.caption && <figcaption className="gm-scene-caption">{props.caption}</figcaption>}
    </figure>
  );
}

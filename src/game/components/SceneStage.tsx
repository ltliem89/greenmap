import type { CSSProperties, ReactNode } from 'react';
import type { HazardKind } from '../gameTypes';
import './scene.css';
import { MountainFloodDetails, LandslideDetails, FrostDetails } from './scenes/langSonDetails';
import { UrbanFloodDetails, RiverbankDetails, SalinityDetails } from './scenes/canThoDetails';
import { CoastalDetails, SubsidenceDetails, DroughtDetails, TideRainDetails } from './scenes/anGiangDetails';

/**
 * Cảnh động SVG/CSS thuần cho 10 nguy cơ GreenMap (làn C).
 * - intensity 0..1: cao = hậu quả nặng hơn (nước cao, trượt xa, tuyết dày, lún sâu, mặn lan xa).
 * - Nhóm học sinh + bạn + người lớn luôn ở nền cao/xa vùng nguy hiểm mọi
 *   intensity, thu nhỏ so với nhà; không mũi tên/vạch "an toàn".
 * - Hotspot: vật dấu hiệu/nhiễu vẽ ngay tại tọa độ vòng, cùng phong cách
 *   (không lộ isSignal); nút giống hệt nhau trước chạm, aria không lộ label.
 * - Intensity có sàn 0,34: hậu quả tốt không xóa hiện tượng/hồi phục sai.
 * - Hạt deterministic (theo chỉ số, không Math.random), ≤40/cảnh; reduced-motion ở scene.css.
 */
export interface SceneHotspot { id: string; x: number; y: number; tapped: boolean; label: string | null }
/** Vị trí đặt giải pháp (placement) vẽ lên cảnh: vòng neo trung tính giống
 * hệt nhau khi đang chọn; đã chọn thì vẽ cây non tại đúng mặt đất/bãi bồi. */
export interface ScenePlacement { id: string; x: number; y: number; label: string; selected: boolean }
export interface SceneStageProps {
  hazard: HazardKind; provinceName?: string; intensity?: number; mini?: boolean;
  hotspots?: SceneHotspot[]; onHotspot?: (id: string) => void; caption?: string;
  placements?: ScenePlacement[];
  /** true ở chặng quyết định: hiện vòng neo mọi vị trí; false ở hậu quả:
   * chỉ vẽ cây non ở vị trí đã chọn. */
  showPlacementMarkers?: boolean;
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
function Tree({ x, y, s = 1, lean = 0, leaf = '#4f6d5a', bare = false, v = 0 }: { x: number; y: number; s?: number; lean?: number; leaf?: string; bare?: boolean; v?: number }) {
  const cx = [-17, -22, -12][v % 3], cy = [-52, -60, -46][v % 3], r1 = [19, 15, 22][v % 3], r2 = [21, 24, 16][v % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lean)}>
        <path d="M0 0 L-3 -44 M0 -26 L-16 -42 M0 -32 L15 -48" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" fill="none" />
        {!bare && (<>
          <circle cx={cx} cy={cy} r={r1} fill={leaf} /><circle cx={-cx - 1} cy={cy - 6} r={r2} fill={leaf} />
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
/* Người lớn đồng hành: cao hơn học sinh, đứng cạnh ở điểm quan sát an toàn. */
function Adult({ x, y, t, flip = false }: { x: number; y: number; t: number; flip?: boolean }) {
  const worried = t > 0.68;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -0.74 : 0.74} 0.74)`}>
      <path d="M-7 -52 L-10 0 M11 -52 L15 0" stroke="#334155" strokeWidth="11" strokeLinecap="round" />
      <path d="M-17 0 h14 M8 0 h15" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
      <rect x="-19" y="-112" width="40" height="64" rx="12" fill="#0f766e" stroke="#115e59" strokeWidth="2" />
      <path d={worried ? 'M17 -100 L40 -124' : 'M17 -100 L38 -82'} stroke="#a9714b" strokeWidth="10" strokeLinecap="round" />
      <path d="M-16 -100 L-27 -70" stroke="#a9714b" strokeWidth="10" strokeLinecap="round" />
      <circle cx="2" cy="-132" r="20" fill="#a9714b" />
      <path d="M-18 -134 A20 20 0 0 1 22 -134 L22 -141 A20 16 0 0 0 -18 -141 Z" fill="#1e293b" />
      <circle cx="11" cy="-130" r="2.5" fill="#1e293b" />
      {worried
        ? <circle cx="13" cy="-120" r="3.4" fill="none" stroke="#7c2d12" strokeWidth="2.2" />
        : <path d="M8 -121 Q13 -117 18 -121" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />}
    </g>
  );
}
/* Nhóm quan sát: học sinh (thu nhỏ ~0,68 so với nhà) + bạn + người lớn,
   luôn đặt trên nền cao/xa vùng nguy hiểm ở mọi intensity (xem từng cảnh). */
function People({ x, y, t, variant = 0, flip = false, umbrella = false, coat = false }:
  { x: number; y: number; t: number; variant?: number; flip?: boolean; umbrella?: boolean; coat?: boolean }) {
  const dir = flip ? -1 : 1;
  return (<>
    <Adult x={x - dir * 40} y={y} t={t} flip={flip} />
    <Student x={x + dir * 38} y={y} t={t} variant={variant + 1} flip={flip} s={0.6} coat={coat} />
    <Student x={x} y={y} t={t} variant={variant} flip={flip} umbrella={umbrella} coat={coat} s={0.68} />
  </>);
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
    <Tree x={90} y={215} s={0.9} leaf="#46685c" v={1} /><Tree x={175} y={262} s={0.72} leaf="#5d7d5a" v={2} /><Tree x={700} y={300} s={1.05} leaf="#4f6d5a" v={1} />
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
    <House x={610} y={348} stilts s={1.05} />
    {/* nước dâng */}
    <g className="gm-scene-anim" style={tr(0, waterY)}>
      <WaterBody y={408} fill="#9a6b44" fill2="#7c5636" opacity={lerp(0.55, 0.94, t)} />
      <g className="gm-scene-flow" stroke="#5d4037" strokeWidth="6" strokeLinecap="round">
        <path d="M330 402 l42 -8 M520 420 l38 -6" />
      </g>
    </g>
    {/* sân nền cao bên phải: trên mực nước cao nhất (346), xa khe/cầu tràn */}
    <path d="M664 300 H800 V340 L724 372 L664 340 Z" fill="#a8b8a2" />
    <rect x="664" y="292" width="136" height="12" rx="5" fill="#7fae7a" />
    <MountainFloodDetails t={t} />
    <People x={716} y={294} t={t} variant={0} flip umbrella={t > 0.3} />
    <Rain t={t} />
  </>);
}

function Landslide({ t }: { t: number }): ReactNode {
  const slide = lerp(0, 58, Math.max(0, t - 0.25) / 0.75); // dung truoc tam hoa (464,414)/nuoc-khe (576,392) // mảng đất trượt xuống chân dốc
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
    <Tree x={120} y={142} s={1.02} leaf="#46685c" v={1} lean={lerp(0, 15, t)} />
    <Tree x={252} y={152} s={0.82} leaf="#5d7d5a" v={2} lean={lerp(0, 19, t)} />
    <Tree x={398} y={238} s={0.68} leaf="#52755a" v={0} lean={lerp(0, 24, t)} />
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
    <House x={652} y={380} s={0.9} wall="#f3e9d2" roof="#8a5a3b" lean={lerp(0, 2.2, t)} />
    {/* xa chân dốc: mép phải đường, ngoài vùng mảng trượt/vũng đục */}
    <LandslideDetails t={t} />
    <People x={738} y={384} t={t} variant={1} flip umbrella={t > 0.45} />
    <Rain t={t} n={30} />
  </>);
}

function Frost({ t }: { t: number }): ReactNode {
  const ice = lerp(0.12, 1, t); // bang gia: vet trong/xam-xanh bam be mat, KHONG phai tuyet phu trang dinh
  return (<>
    <rect width="800" height="450" fill={t > 0.55 ? '#c7d8ea' : '#dcebf5'} /><Clouds dark={t * 0.4} y={44} />
    <path d="M-40 450 L240 90 L470 450 Z" fill="#7d94a8" />
    <path d="M300 450 L560 130 L820 450 Z" fill="#93aabd" />
    {/* KHONG mang trang tren suon/dinh nui (doc thanh tuyet phu dinh Mau Son):
        bang gia chi bam mai/canh/co o chan nui, kem nhan chu tai cho */}
    <g fontFamily="system-ui, sans-serif" fontWeight="700" fill="#1e3a4c" textAnchor="middle">
      <rect x="196" y="56" width="408" height="40" rx="20" fill="#ffffff" opacity="0.94" stroke="#64748b" strokeWidth="1.8" />
      <text x="400" y="84" fontSize="21">Băng bám mái/cành — không phải tuyết</text>
    </g>
    {/* ruộng bậc thang: vệt băng mỏng trong bám mép ruộng, không dải trắng phủ */}
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <path d={`M${30 + i * 26} ${348 + i * 34} h${300 - i * 44} l22 26 h-${322 - i * 44} Z`} fill="#a8b8a2" />
        <path className="gm-scene-anim" d={`M${44 + i * 26} ${352 + i * 34} h${120 - i * 20} M${210 + i * 10} ${356 + i * 34} h${70 - i * 14}`}
          fill="none" stroke="#d7e8f2" strokeWidth="5" strokeLinecap="round" opacity={ice * 0.8} />
      </g>
    ))}
    {/* mặt đất lạnh: nền xám-xanh nhạt + vệt sương muối trên cỏ (khác băng giá trên mái/cành) */}
    <rect x="0" y="424" width="800" height="26" fill="#b9c9c2" opacity={lerp(0.5, 0.9, t)} />
    <g stroke="#eef6fb" strokeWidth="3.4" strokeLinecap="round" opacity={ice}>
      <path d="M150 366 q3 -12 -3 -20 M172 368 q2 -13 -4 -22 M214 366 q4 -11 10 -17 M120 392 q3 -10 -2 -17" fill="none" />
    </g>
    <House x={600} y={392} s={1.1} wall="#f3e9d2" roof="#7a5c48" />
    {/* băng mái khớp đúng trong tam giác mái nhà chính (đỉnh 600,291; mép 538/662,330):
        vệt trong xám-xanh dọc theo độ dốc mái, không phủ trắng, không lơ lửng trên mái */}
    <g className="gm-scene-anim" fill="none" stroke="#cfe3ee" strokeLinecap="round" opacity={ice}>
      <path d="M562 322 L594 302" strokeWidth="7" />
      <path d="M580 326 L604 310" strokeWidth="5" />
      <path d="M638 322 L606 302" strokeWidth="7" />
      <path d="M620 326 L600 312" strokeWidth="5" />
    </g>
    {/* khói bếp mỏng dần khi rét sâu */}
    <g className="gm-scene-anim" fill="#eef2f5" opacity={lerp(0.8, 0.25, t)}>
      <circle cx="648" cy="272" r="11" /><circle cx="664" cy="250" r="15" /><circle cx="686" cy="224" r="19" />
    </g>
    <Tree x={462} y={398} bare /><Tree x={712} y={400} s={0.9} bare v={2} />
    {/* băng bám cành: vệt mỏng xám-xanh dọc cành, không cục trắng như tuyết đọng */}
    <g fill="none" stroke="#cfe3ee" strokeLinecap="round" opacity={ice}>
      <path d="M448 356 L462 330 M476 350 L462 326" strokeWidth="4" />
      <path d="M700 362 L712 340 M726 356 L714 334" strokeWidth="3.6" />
    </g>
    {/* chuồng trâu */}
    <g transform="translate(96 392)">
      <rect x="-62" y="-66" width="124" height="66" fill="#b49a7e" stroke="#6d5640" strokeWidth="3" />
      <path d="M-72 -64 L0 -102 L72 -64 Z" fill="#8b7355" />
      {/* khong ve con trau trong chuong: vat trau cua hotspot vat-nuoi-run
          ve ngay tai tam nay, ve them se thanh hai icon trau chong nhau.
          Chuong chi co dong rom + rao ngang de doc la chuong vat nuoi. */}
      <ellipse cx="-30" cy="-10" rx="24" ry="11" fill="#d9c08a" />
      <path d="M-48 -12 q18 -8 36 0 M-44 -6 q16 -6 32 0" fill="none" stroke="#b49a2e" strokeWidth="3" strokeLinecap="round" />
      <path d="M18 -34 V0 M44 -34 V0 M12 -26 H58 M12 -12 H58" stroke="#8b7355" strokeWidth="4.4" strokeLinecap="round" fill="none" />
    </g>
    {/* vũng nước đóng băng mỏng (hotspot bang-vung-nuoc 392,414) */}
    <ellipse cx="392" cy="424" rx="34" ry="10" fill="#64748b" />
    <ellipse className="gm-scene-anim" cx="392" cy="421" rx={lerp(10, 30, t)} ry="7" fill="#cfe3ee" opacity={ice} />
    <FrostDetails t={t} />
    <People x={498} y={400} t={t} variant={2} coat />
    {/* băng giá bám cành/mái — không tuyết rơi, không phủ trắng đỉnh để khỏi lẫn sương muối/băng giá */}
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
    <rect x="470" y="336" width="330" height="36" fill="#cbd5e1" />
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
    {/* vỉa hè cao (338) trên mực nước cao nhất (354), xa cống/tủ điện */}
    <UrbanFloodDetails t={t} />
    <People x={662} y={338} t={t} variant={3} flip umbrella={t > 0.25} />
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
    {/* phía trong bờ, cách vết nứt ~140 đơn vị, không đứng trên mảng sụp */}
    <RiverbankDetails t={t} />
    <People x={232} y={234} t={t} variant={1} />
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
      <path d="M196 386 Q420 356 760 392 L760 436 Q420 452 196 432 Z" fill="#8fa8a0" opacity="0.8" />
      <path d="M196 400 Q420 376 720 404" fill="none" stroke="#5f7a72" strokeWidth="5" strokeDasharray="16 12" opacity="0.8" />
    </g>
    {/* nước mặn tràn mặt ruộng khi cao */}
    <rect className="gm-scene-anim" x="292" y="330" width="508" height="16" fill="#7fb0cc" opacity={lerp(0, 0.75, Math.max(0, t - 0.45) / 0.55)} />
    <RiceField x={330} y={330} w={300} t={t} yellow />
    {/* nhan man + chu giai "phai do moi biet" ve o SalinityDetails lop tren
        cung (ve o day bi lop phu dat trung tinh cua details che mat) */}
    <House x={706} y={318} s={0.9} roof="#0f766e" />
    {/* chum nước ngọt cạn dần */}
    <g transform="translate(636 392)">
      <path d="M-24 -34 h48 l8 52 q-32 16 -64 0 Z" fill="#b45309" />
      <ellipse className="gm-scene-anim" cx="0" cy={lerp(-24, 2, t)} rx="19" ry="6" fill="#93c5fd" />
    </g>
    {/* bờ ruộng cao (318) trên lớp nước mặn mặt ruộng (330) */}
    <SalinityDetails t={t} />
    <People x={548} y={318} t={t} variant={2} flip />
  </>);
}

function CoastalErosion({ t }: { t: number }): ReactNode {
  // 0.3.8 (lan canh/nhan): bo vach chia thang dung hai nua — toa do hotspot
  // xen ke (nha 152/co 304 nhan ven bien o trai, ham-ech 336 ven song,
  // song 520 ven bien) nen moi vach thang deu dat sai boi canh it nhat mot
  // diem. Bo cuc moi: canh chinh VEN BIEN Kien Giang cu (nha trong de trai,
  // bai boi am duoi dan co, de cheo, tam song 520,396 tren bai boi tien canh
  // phia bien cua chan de, hang ngap
  // man + khoang trong 560,252, thuyen 704,261 tren bien) + KHUNG INSET
  // ven song/kenh o duoi-giua chua ham-ech 336,369 (ve o CoastalDetails).
  const waveY = lerp(18, -26, t);
  return (<>
    <rect width="800" height="450" fill="#dceef5" /><Clouds dark={t * 0.35} y={48} />
    <circle cx="92" cy="64" r="28" fill="#fbbf24" opacity="0.85" />
    {/* mat bien phia phai tu chan troi 226 */}
    <rect x="360" y="226" width="440" height="224" fill="#4f86a8" />
    <g className="gm-scene-anim" style={tr(0, waveY)}>
      <path className="gm-scene-wave-a" d="M360 244 q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V282 H360 Z"
        fill="#8fc3dd" opacity="0.85" />
    </g>
    {/* hang cay xa phia trong de (trai) */}
    <path d="M0 258 V232 Q90 214 190 222 Q260 228 320 220 V258 Z" fill="#7fae7a" opacity="0.8" />
    <g fill="#4f7d5b" opacity="0.85">
      <circle cx="36" cy="214" r="20" /><circle cx="96" cy="206" r="24" />
      <circle cx="162" cy="212" r="21" /><circle cx="232" cy="208" r="23" />
    </g>
    {/* nen dat phia trong de: ruong/san nha (nha 152,270 tren nen nay) */}
    <path d="M0 450 L0 258 Q140 240 260 254 Q330 264 386 306 L404 450 Z" fill="#a8c69a" />
    <path d="M0 450 L0 312 Q120 300 220 308 L260 450 Z" fill="#d9c9a8" />
    <path d="M0 312 Q120 300 220 308" fill="none" stroke="#7fae7a" strokeWidth="10" />
    {/* than de cheo: dinh de 286,306-400,246, suon phia bien xuong chan de
        ~452,342 roi 440,450; tam song-danh 520,396 va diem dat song manh
        496,414 deu tren bai boi tien canh phia bien, ngoai than/chan de */}
    <path d="M240 450 L286 306 L400 246 L452 342 L440 450 Z" fill="#8b7355" />
    <path d="M286 306 L400 246 L416 270 L308 326 Z" fill="#7fae7a" />
    <path d="M400 246 L452 342" fill="none" stroke="#6d5640" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
    {/* bai boi am truoc de duoi dan co 304,270: bun + vet nuoc nong,
        ve tren chan suon de phia trong de de doc la bai boi ven bien */}
    <ellipse cx="292" cy="312" rx="88" ry="17" fill="#a58e74" opacity="0.95" />
    <ellipse cx="292" cy="307" rx="64" ry="10" fill="#7fb0cc" opacity="0.7" />
    {/* dat lo o chan de phia bien (trai-duoi tam hotspot song-danh) */}
    <ellipse className="gm-scene-anim" cx="462" cy="376" rx={lerp(20, 36, t)} ry="13" fill="#a58e74" opacity={lerp(0.5, 0.95, t)} />
    {/* song bien tien canh phai: ngon song cong don gian (khong vet xoan oc
        doc thanh ky hieu la o goc phai-duoi), dam dan theo intensity */}
    <g fill="none" stroke="#f0f9ff" strokeLinecap="round" opacity={lerp(0.45, 0.95, t)}>
      <path className="gm-scene-anim" d="M566 424 q26 -20 52 0 q26 -20 52 0 q26 -20 52 0" strokeWidth="8" />
      <path className="gm-scene-anim" d="M596 442 q24 -16 48 0 q24 -16 48 0 q24 -16 48 0" strokeWidth="7" />
    </g>
    <CoastalDetails t={t} />
    {/* nguoi quan sat trong de, tren san nha, xa chan de/bai boi */}
    <People x={72} y={312} t={t} variant={3} />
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
    {/* tang dat cat chi o dai duoi (338-450): san/rao/chai/gieng/duong o details
        nam tren mat dat phia tren, khong nam trong long dat */}
    <rect x="0" y="338" width="612" height="112" fill="#a58e74" />
    <rect x="0" y="392" width="612" height="58" fill="#8b7355" />
    <g className="gm-scene-anim" style={tr(0, lerp(0, 22, t))}>
      <path d="M0 418 Q200 402 420 416 T612 412 V450 H0 Z" fill="#6489a6" opacity="0.85" />
    </g>
    {/* khối mặt đất lún: nhà, sân, đê */}
    <g className="gm-scene-anim" style={tr(0, sink)}>
      <rect x="0" y="282" width="612" height="20" fill="#7fae7a" />
      <rect x="0" y="302" width="612" height="36" fill="#d9c9a8" />
      <House x={232} y={284} s={1.12} lean={lerp(0, 4.2, t)} />
      <g transform="translate(276 238)"><Crack t={t} w={3.6} d="M0 0 l14 18 l-10 16 l16 20" /></g>
      <path d="M452 284 L520 226 L588 284 Z" fill="#8b7355" />
      <path d="M452 284 L520 226 L588 284" fill="none" stroke="#4f6d5a" strokeWidth="12" />
      <ellipse className="gm-scene-anim" cx="356" cy="292" rx={lerp(18, 74, t)} ry="9" fill="#6489a6" opacity={lerp(0.15, 0.9, t)} />
      <g transform="translate(330 284)"><Crack t={t} w={3.4} d="M0 0 l22 8 l18 -6 l24 10" /></g>
    </g>
    {/* nước tràn qua đê khi lún sâu */}
    <path className="gm-scene-anim" d="M612 262 Q566 292 548 330 L584 330 Q596 296 628 278 Z"
      fill="#7fb0cc" opacity={lerp(0, 0.92, Math.max(0, t - 0.55) / 0.45)} />
    {/* duong mat dat ban dau (moc so sanh): tu cot moc ke ngang, mat dat
        lun xuong duoi duong nay theo t */}
    <path d="M75 284 H446" fill="none" stroke="#b91c1c" strokeWidth="2.6"
      strokeDasharray="10 8" opacity="0.75" />
    {/* cột mốc KHÔNG lún để so sánh + chu thich */}
    <g transform="translate(66 300)">
      <rect x="-9" y="-118" width="18" height="118" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.4" />
      <path d="M-9 -96 h18 M-9 -64 h18 M-9 -32 h18" stroke="#b91c1c" strokeWidth="5" />
      <path d="M-30 0 h60" stroke="#475569" strokeWidth="8" strokeLinecap="round" />
    </g>
    <g fontFamily="system-ui, sans-serif" fontWeight="700" fill="#7f1d1d" textAnchor="middle">
      <rect x="60" y="112" width="356" height="70" rx="16" fill="#ffffff" opacity="0.96" stroke="#b91c1c" strokeWidth="2" />
      <text x="238" y="142" fontSize="23">Cột mốc cố định (không lún)</text>
      <text x="238" y="170" fontSize="21" fontWeight="600">so với mặt đất hạ dần ↓</text>
      <path d="M84 182 L70 200" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* giếng + máy bơm neo tren be be tong mat dat, lun CUNG khoi nen
        (truoc day may bom treo tren cot cao 132px, lo lung muc cao) */}
    <g className="gm-scene-anim" style={tr(0, sink)}>
      <g transform="translate(420 284)">
        <rect x="-46" y="-10" width="104" height="12" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
        <rect x="-10" y="-34" width="20" height="26" fill="#94a3b8" stroke="#64748b" strokeWidth="2" />
        <g className="gm-scene-pump"><rect x="-34" y="-72" width="62" height="40" rx="8" fill="#b44c00" /></g>
        <circle cx="-3" cy="-52" r="11" fill="#7c3f21" />
        <path d="M28 -60 q40 -4 54 24" fill="none" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
        <g className="gm-scene-anim" opacity={lerp(0.25, 1, t)} stroke="#93c5fd" strokeWidth="6" strokeLinecap="round">
          <path d="M86 -30 q8 18 2 34" fill="none" />
        </g>
      </g>
    </g>
    {/* bệ bê tông cao cạnh cột mốc: KHÔNG lún theo khối đất, xa nhà nứt */}
    <rect x="42" y="296" width="128" height="16" rx="4" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
    <SubsidenceDetails t={t} />
    <People x={118} y={298} t={t} variant={0} />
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
    <DroughtDetails t={t} />
    <People x={516} y={342} t={t} variant={1} flip />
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
      <path d="M-46 -50 L0 -84 L46 -50 Z" fill="#0f766e" />
      <g className="gm-scene-pump"><rect x="-20" y="-38" width="40" height="30" rx="6" fill="#b44c00" /></g>
      <path d="M-38 -14 q-52 10 -66 52" fill="none" stroke="#334155" strokeWidth="9" strokeLinecap="round" />
    </g>
    {/* đồng + nhà phía trong đê, nước mưa úng dâng */}
    <rect x="492" y="330" width="308" height="120" fill="#a58e74" />
    <rect x="492" y="316" width="308" height="16" fill="#7fae7a" />
    <RiceField x={516} y={330} w={170} t={t * 0.7} yellow={false} />
    <House x={728} y={318} s={0.92} stilts roof="#b45309" />
    <g className="gm-scene-anim" style={tr(0, innerY)}>
      <path className="gm-scene-wave-a" d="M412 404 q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V470 H412 Z"
        fill="#6489a6" opacity={lerp(0.45, 0.93, t)} />
    </g>
    {/* tràn đê khi triều cực đoan */}
    <path className="gm-scene-anim" d="M356 252 Q410 226 448 262 L428 292 Q396 262 368 278 Z"
      fill="#8fc3dd" opacity={lerp(0, 0.95, Math.max(0, t - 0.68) / 0.32)} />
    {/* sân nền cao cạnh nhà sàn: trên mực úng cao nhất (358), ngoài ruộng */}
    <rect x="566" y="310" width="150" height="12" rx="5" fill="#7fae7a" />
    <path d="M566 322 H716 L700 348 H582 Z" fill="#a58e74" />
    <TideRainDetails t={t} />
    <People x={608} y={312} t={t} variant={2} flip umbrella={t > 0.2} />
    <Rain t={t} />
  </>);
}

/* ============ VẬT TẠI HOTSPOT (chặng dấu hiệu) ============
   Engine giấu label (null) trước khi chạm để không lộ đáp án, nên vật được
   chọn theo từ khóa trong id (và label khi đã hiện). MỌI vật — dấu hiệu hay
   nhiễu — cùng một phong cách: đĩa nền trắng mờ giống hệt, cùng cỡ, cùng
   độ bão hòa, không màu phán xét (không xanh/đỏ/tick). Vòng chạm (CSS) và
   vật dùng chung displayPos nên vòng luôn nằm đúng tâm vật nhìn thấy. */
export function displayPos(
  h: { x: number; y: number; id?: string },
  hazard?: HazardKind,
  t?: number,
): { x: number; y: number } {
  let x = Math.min(94, Math.max(6, Number.isNaN(h.x) ? 50 : h.x));
  let y = Math.min(92, Math.max(9, Number.isNaN(h.y) ? 50 : h.y));
  // Không để vòng/vật nằm dưới badge MÔ PHỎNG (trái) / badge tỉnh (phải):
  // đẩy xuống dưới dải badge; vật và vòng dịch cùng nhau nên vẫn khớp.
  if (y < 21 && (x < 36 || x > 70)) y = 21;
  // Sut lun: nha/duong/cong/san ha xuong sink=lerp(0,52,t) px so voi cot
  // moc — hotspot tren cac vat do phai ha theo cung muc, khong dung tinh
  // tren troi khi muc lun cao. May bay tren troi giu nguyen. Moi diem con
  // lai dich cung mot luong nen khoang cach tung cap khong giam.
  if (hazard === 'subsidence' && h.id !== 'may-bay' && typeof t === 'number') {
    y = Math.min(94, y + lerp(0, 52, t) / 4.5);
  }
  return { x, y };
}

/* Diem neo hien thi placement tren canh (toa do % goc trong gameData co
 * diem nam tren troi/bien: khoang-trong 48,44; sau-de 82,36). Canh neo
 * lai vao mat dat/bai boi dung boi canh cua tung vi tri; khong doi du lieu
 * co che/diem. Song manh 62,92 khop gameData: tren bai boi tien canh phia
 * bien cua de (496,414 px), khong tren than/chan de; nuoc sau o vung nuoc. */
const PLACEMENT_ANCHORS: Record<string, { x: number; y: number }> = {
  'bai-boi-on-dinh-truoc-de': { x: 74, y: 87 },
  'khuc-quanh-bo-song': { x: 30, y: 78 },
  'khoang-trong-hang-cay': { x: 70, y: 80 },
  'sau-de': { x: 16, y: 71 },
  'nuoc-sau-xa-bo': { x: 90, y: 84 },
  'song-manh-bai-chua-on-dinh': { x: 62, y: 92 },
};
export function placementPos(p: ScenePlacement): { x: number; y: number } {
  const a = PLACEMENT_ANCHORS[p.id];
  if (a) return a;
  return {
    x: Math.min(94, Math.max(6, Number.isNaN(p.x) ? 50 : p.x)),
    y: Math.min(92, Math.max(12, Number.isNaN(p.y) ? 50 : p.y)),
  };
}
const PLACEMENT_SCALE: Record<string, number> = {
  'khuc-quanh-bo-song': 0.42, // mam non trong khung inset ven song
  'sau-de': 0.8,
};
function PlacementMark({ p, showMarker }: { p: ScenePlacement; showMarker: boolean }) {
  const { x, y } = placementPos(p);
  if (!p.selected && !showMarker) return null;
  const s = PLACEMENT_SCALE[p.id] ?? 1;
  return (
    <g transform={`translate(${x * 8} ${y * 4.5}) scale(${s})`} aria-hidden="true">
      <ellipse rx="30" ry="10" fill="none"
        stroke={p.selected ? '#14532d' : '#334155'} strokeWidth="3"
        strokeDasharray={p.selected ? undefined : '7 6'} opacity="0.9" />
      {p.selected && (<>
        {/* cum cay non ngap man: re chum cam xuong bai, mam xanh vuon len */}
        <path d="M0 -34 L-16 2 M0 -34 L-5 4 M0 -34 L7 4 M0 -34 L18 0 M0 -34 V-52"
          stroke="#5d4037" strokeWidth="4.4" strokeLinecap="round" fill="none" />
        <circle cx="-13" cy="-56" r="13" fill="#2f7d5b" />
        <circle cx="12" cy="-60" r="14" fill="#359268" />
        <circle cx="0" cy="-72" r="15" fill="#2f7d5b" />
      </>)}
    </g>
  );
}
type ObjKind =
  | 'rain' | 'muddy-water' | 'water-edge' | 'sign' | 'tree' | 'lean-tree' | 'flower-tree'
  | 'bicycle' | 'motorbike' | 'crack' | 'wall-crack' | 'cracked-earth' | 'flowers'
  | 'bird' | 'frost' | 'ice' | 'buffalo' | 'sun' | 'dog' | 'cat' | 'smoke' | 'drain'
  | 'sluice' | 'electric' | 'lamp' | 'lantern' | 'cafe' | 'house' | 'undercut' | 'boat'
  | 'rice' | 'jar' | 'fish' | 'cloud' | 'wave-dike' | 'gap-trees' | 'gate' | 'puddle'
  | 'plane' | 'kite' | 'chickens' | 'leak' | 'egret' | 'generic';
export function kindFromHotspot(h: SceneHotspot): ObjKind {
  const s = `${h.id} ${h.label ?? ''}`.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const has = (...ws: string[]) => ws.some((w) => s.includes(w));
  // Thứ tự quan trọng: cụm đặc thù trước từ chung (vd ghe-cho-lua là ghe,
  // nuoc-sat-meo là nước sát mép chứ không phải mèo, chó ngủ dưới gốc cây
  // vẫn là chó, chim đậu cột điện vẫn là chim).
  if (has('khoang-trong', 'khoang trong')) return 'gap-trees';
  if (has('ham-ech', 'ham ech')) return 'undercut';
  if (has('song-danh', 'song danh', 'chan-de', 'chan de')) return 'wave-dike';
  if (has('ri-nuoc', 'ri nuoc', 'bo-bao-ri')) return 'leak';
  if (has('bang-vung', 'dong-bang', 'lop-bang', 'bang mong')) return 'ice';
  if (has('suong-muoi', 'suong muoi')) return 'frost';
  if (has('den-long', 'den long')) return 'lantern';
  if (has('den-duong', 'den duong')) return 'lamp';
  if (has('co-bien', 'dan-co', 'dan co')) return 'egret';
  if (has('chim')) return 'bird';
  if (has('ca-nhay', 'ca nhay')) return 'fish';
  if (has('ghe', 'thuyen')) return 'boat';
  if (has('cho-', 'cho ', 'chu-cho', 'chu cho')) return 'dog';
  if (has('ga-', 'dan-ga', 'dan ga')) return 'chickens';
  if (has('quan-ca-phe', 'ca-phe', 'ca phe')) return 'cafe';
  if (has('bang-hieu', 'bang-chi', 'bang hieu', 'bang chi')) return 'sign';
  if (has('xe-dap', 'xe dap')) return 'bicycle';
  if (has('xe-may', 'xe may')) return 'motorbike';
  if (has('qua-cong', 'qua cong')) return 'sluice';
  if (has('cua-ket', 'cua cong', 'cong ket')) return 'gate';
  if (has('cong')) return 'drain';
  if (has('duong-lun', 'dong-nuoc', 'dong nuoc', 'lun-trung')) return 'puddle';
  if (has('chum', 'be-tru', 'be tru')) return 'jar';
  if (has('lua')) return 'rice';
  if (has('nut-tuong', 'nut tuong', 'tuong')) return 'wall-crack';
  if (has('dat-nut', 'dat nut', 'nut-kho', 'nut kho')) return 'cracked-earth';
  if (has('nut')) return 'crack';
  if (has('cot-dien', 'tu-dien', 'dien')) return 'electric';
  if (has('sat-mep', 'sat-meo', 'cham-mep', 'tran-bo', 'sat mep', 'cham mep', 'tran bo')) return 'water-edge';
  if (has('nuoc', 'suoi', 'khe', 'kenh')) return 'muddy-water';
  if (has('meo')) return 'cat';
  if (has('hoa-phuong', 'hoa phuong')) return 'flower-tree';
  if (has('cay-nghieng', 'cay nghieng', 'nghieng')) return 'lean-tree';
  if (has('cay')) return 'tree';
  if (has('hoa')) return 'flowers';
  if (has('dieu')) return 'kite';
  if (has('khoi')) return 'smoke';
  if (has('vat-nuoi', 'vat nuoi', 'trau')) return 'buffalo';
  if (has('mua')) return 'rain'; // trước 'nang': "Mưa nặng hạt" chứa 'nang'
  if (has('nang')) return 'sun';
  if (has('may-bay', 'may bay')) return 'plane';
  if (has('may')) return 'cloud';
  if (has('nha')) return 'house';
  return 'generic';
}
const OUT = { stroke: '#475569', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
function HotspotObject({ h, hazard, t }: { h: SceneHotspot; hazard?: HazardKind; t?: number }) {
  const { x, y } = displayPos(h, hazard, t);
  const kind = kindFromHotspot(h);
  const body = ((): ReactNode => {
    switch (kind) {
      case 'rain': return (<>
        <ellipse cx="-8" cy="-14" rx="24" ry="14" fill="#94a3b8" /><ellipse cx="14" cy="-18" rx="19" ry="13" fill="#aebfd0" />
        <path d="M-22 2 l-5 14 M-6 4 l-5 14 M10 4 l-5 14 M24 0 l-5 14" stroke="#5e8fb0" strokeWidth="4" strokeLinecap="round" /></>);
      case 'muddy-water': return (<>
        <path d="M-34 8 Q-17 -2 0 8 T34 8 V24 Q17 32 0 24 T-34 24 Z" fill="#9a6b44" />
        <path d="M-28 2 q9 -7 18 0 t18 0 t18 0" fill="none" stroke="#7c5636" strokeWidth="4" strokeLinecap="round" />
        <path d="M-18 -14 l22 8 M2 -20 l20 7" stroke="#5d4037" strokeWidth="5" strokeLinecap="round" /></>);
      case 'water-edge': return (<>
        <path d="M-36 22 H36 L28 4 H-28 Z" fill="#94a3b8" />
        <path d="M-36 4 Q-18 -6 0 4 T36 4 V14 Q18 6 0 14 T-36 14 Z" fill="#6489a6" />
        <path d="M-24 -16 h48" stroke="#f8fafc" strokeWidth="5" strokeDasharray="12 8" /></>);
      case 'sign': return (<>
        <path d="M0 28 V-6" {...OUT} strokeWidth="5" />
        <rect x="-30" y="-30" width="60" height="28" rx="4" fill="#fef3c7" {...OUT} />
        <path d="M-20 -20 h40 M-14 -11 h28" stroke="#92400e" strokeWidth="4" strokeLinecap="round" /></>);
      case 'tree': case 'lean-tree': case 'flower-tree': return (
        <g transform={kind === 'lean-tree' ? 'rotate(16)' : undefined}>
          <path d="M0 28 L-2 -8 M0 6 L-15 -8 M0 0 L14 -14" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" fill="none" />
          {/* phuong: la xanh xen hoa cam nhat (hoa tan cuoi mua), khong tan
              do ruc nhu giua he khi canh la mua mua/nuoc len */}
          <circle cx="-16" cy="-16" r="15" fill={kind === 'flower-tree' ? '#7d9b5a' : '#4f6d5a'} />
          <circle cx="15" cy="-20" r="16" fill={kind === 'flower-tree' ? '#e08a3c' : '#5d8069'} />
          <circle cx="0" cy="-30" r="17" fill={kind === 'flower-tree' ? '#8aa860' : '#4f6d5a'} />
          {kind === 'flower-tree' && <g fill="#fde68a"><circle cx="-14" cy="-24" r="3.4" /><circle cx="10" cy="-32" r="3.4" /><circle cx="18" cy="-14" r="3.4" /></g>}
        </g>);
      case 'bicycle': return (<>
        <circle cx="-20" cy="16" r="13" fill="none" {...OUT} strokeWidth="4" />
        <circle cx="22" cy="16" r="13" fill="none" {...OUT} strokeWidth="4" />
        <path d="M-20 16 L-4 -8 H14 L22 16 M-4 -8 L2 16 M14 -8 l4 -10 M-12 -12 h12" fill="none" stroke="#b44c00" strokeWidth="4.4" strokeLinecap="round" /></>);
      case 'motorbike': return (<>
        <circle cx="-21" cy="18" r="12" fill="none" stroke="#1e293b" strokeWidth="6" />
        <circle cx="23" cy="18" r="12" fill="none" stroke="#1e293b" strokeWidth="6" />
        <path d="M-21 18 L-6 -6 H16 L23 18 M-6 -6 L4 18 M16 -6 l8 -14" fill="none" stroke="#0f766e" strokeWidth="6" strokeLinecap="round" />
        <rect x="-18" y="-14" width="26" height="8" rx="4" fill="#334155" /></>);
      case 'crack': return (<>
        <path d="M-34 26 L-10 -24 L14 -14 L34 26 Z" fill="#a58e74" {...OUT} />
        <path d="M-2 -22 l8 14 l-10 10 l12 14 l-6 12" fill="none" stroke="#3e2723" strokeWidth="4.4" strokeLinecap="round" /></>);
      case 'wall-crack': return (<>
        <rect x="-28" y="-28" width="56" height="56" rx="3" fill="#f8fafc" {...OUT} />
        <path d="M-6 -28 l10 16 l-12 12 l14 16 l-8 12" fill="none" stroke="#3e2723" strokeWidth="4.4" strokeLinecap="round" /></>);
      case 'cracked-earth': return (<>
        <path d="M-36 24 L-26 -8 H26 L36 24 Z" fill="#d9bd8f" {...OUT} />
        <path d="M-28 2 l20 8 l-12 10 M2 -6 l4 16 l18 6 M-8 20 l16 -6" fill="none" stroke="#6d5640" strokeWidth="3.6" strokeLinecap="round" /></>);
      case 'flowers': return (<>
        <path d="M-18 28 V2 M0 28 V-6 M18 28 V2" stroke="#4f6d5a" strokeWidth="4" strokeLinecap="round" />
        {[[-18, -6], [0, -15], [18, -6]].map(([cx, cy], i) => (
          <g key={i} fill={['#e08a3c', '#d97706', '#c96a1e'][i]}>
            <circle cx={cx - 7} cy={cy} r="6" /><circle cx={cx + 7} cy={cy} r="6" />
            <circle cx={cx} cy={cy - 7} r="6" /><circle cx={cx} cy={cy + 6} r="6" />
            <circle cx={cx} cy={cy} r="4" fill="#fef3c7" />
          </g>))}</>);
      case 'bird': return (<>
        <path d="M14 30 V-12 M-2 -12 h32" {...OUT} strokeWidth="4.4" />
        <ellipse cx="-8" cy="-18" rx="17" ry="11" fill="#7d94a8" {...OUT} />
        <circle cx="7" cy="-26" r="8" fill="#93aabd" {...OUT} />
        <path d="M14 -26 l11 3 l-11 4 M-24 -20 l-12 -6 M-6 -12 v8 M2 -12 v8" fill="none" {...OUT} /></>);
      case 'egret': return (<>
        {/* dan co trang bay tren bai boi: canh vo, co cong, chan duoi thang */}
        <g fill="#f8fafc" {...OUT}>
          <ellipse cx="-10" cy="2" rx="19" ry="9" />
          <path d="M-24 -2 Q-34 -22 -16 -26 Q-6 -16 -8 -4 Z" />
          <path d="M4 -4 Q16 -24 30 -20 Q22 -6 10 0 Z" />
        </g>
        <path d="M6 -2 q10 -8 16 -4 M-26 6 l-12 8 M-20 9 l-9 9" fill="none" {...OUT} strokeWidth="3.2" />
        <path d="M22 -6 l12 2 l-11 4" fill="#d97706" {...OUT} strokeWidth="2" />
        <g fill="#f8fafc" {...OUT} strokeWidth="2">
          <ellipse cx="-24" cy="24" rx="11" ry="5.4" />
          <path d="M-32 22 q-6 -12 3 -15 q6 6 3 13 Z" />
        </g>
        <path d="M-14 22 q7 -5 11 -2 M-34 27 l-8 5" fill="none" {...OUT} strokeWidth="2.6" /></>);
      case 'frost': return (<>
        <path d="M-36 20 Q0 6 36 20 V28 H-36 Z" fill="#cfe3d8" {...OUT} />
        <path d="M-26 18 q4 -18 -4 -28 M-8 16 q2 -20 -4 -32 M12 16 q4 -18 12 -26 M26 18 q2 -14 8 -20"
          fill="none" stroke="#7fae7a" strokeWidth="4.4" strokeLinecap="round" />
        {/* tinh the suong muoi nho bam ngon la/co, khong cuc trang lo lung */}
        <g fill="#ffffff" stroke="#b6c2cf" strokeWidth="1.2">
          <circle cx="-30" cy="-10" r="2.8" /><circle cx="-12" cy="-16" r="2.8" />
          <circle cx="24" cy="-10" r="2.8" /><circle cx="34" cy="-2" r="2.4" /><circle cx="2" cy="-6" r="2.4" />
        </g></>);
      case 'ice': return (<>
        {/* lop bang mong tren mat vung nuoc: mat bang nut + mep bang bam co.
            KHONG ky hieu bong tuyet (doc thanh tuyet roi — Mau Son khong
            tuyet); bang gia/suong muoi bam be mat, khong roi tu troi. */}
        <ellipse cx="0" cy="14" rx="34" ry="15" fill="#dbeafe" {...OUT} />
        <path d="M-24 10 l16 6 l-8 8 M4 4 l12 10 l-14 6 M18 20 l10 -8" fill="none" stroke="#7fb0cc" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M-30 2 q3 -14 -3 -22 M-16 0 q2 -15 -4 -24 M22 0 q4 -13 11 -19" fill="none" stroke="#7fae7a" strokeWidth="4" strokeLinecap="round" />
        <g fill="#eef6fb" stroke="#b6c2cf" strokeWidth="1.2">
          <circle cx="-33" cy="-20" r="2.6" /><circle cx="-20" cy="-24" r="2.6" /><circle cx="33" cy="-19" r="2.6" />
        </g></>);
      case 'buffalo': return (<>
        <ellipse cx="-2" cy="2" rx="27" ry="16" fill="#64748b" {...OUT} />
        <circle cx="27" cy="-6" r="12" fill="#64748b" {...OUT} />
        <path d="M20 -16 q-10 -12 -20 -9 M34 -16 q10 -12 20 -9" fill="none" stroke="#e2e8f0" strokeWidth="4.4" strokeLinecap="round" />
        <path d="M-18 14 v14 M14 14 v14 M-29 -2 q-8 12 -4 24" fill="none" {...OUT} strokeWidth="4.4" />
        <circle cx="30" cy="-8" r="2.4" fill="#1e293b" /></>);
      case 'sun': return (<>
        {/* nang tren mai nha: mat troi nhe phia tren mai, khong dia nang
            nam giua suon nui/dat (chi con nhan nang-chieu tren mai;
            canh bang gia ls-bang-gia khong co phan tu nang) */}
        <path d="M-38 30 L0 6 L38 30 Z" fill="#7a5c48" {...OUT} />
        <path d="M-24 22 L0 8 L24 22" fill="none" stroke="#5d4634" strokeWidth="3" strokeLinecap="round" />
        <g transform="translate(0 -16)">
          <g stroke="#d97706" strokeWidth="4" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return <line key={i} x1={Math.cos(a) * 16} y1={Math.sin(a) * 16} x2={Math.cos(a) * 25} y2={Math.sin(a) * 25} />;
            })}
          </g>
          <circle r="13.5" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
        </g></>);
      case 'dog': case 'cat': return (<>
        <ellipse cx="-4" cy="8" rx="24" ry="14" fill={kind === 'dog' ? '#b49a7e' : '#94a3b8'} {...OUT} />
        <circle cx="22" cy="-4" r="12" fill={kind === 'dog' ? '#c4ab8d' : '#aebfd0'} {...OUT} />
        {kind === 'dog'
          ? <path d="M15 -14 q-6 12 2 18 M-27 2 q-12 -8 -10 -20" fill="none" {...OUT} strokeWidth="5" />
          : <path d="M14 -13 l-2 -11 l10 6 M28 -13 l4 -10 l6 9 M-27 4 q-14 -2 -14 -18" fill="none" {...OUT} strokeWidth="4" />}
        <path d="M-16 18 v10 M12 18 v10" {...OUT} strokeWidth="4.4" />
        <circle cx="26" cy="-6" r="2.2" fill="#1e293b" /></>);
      case 'smoke': return (<>
        <path d="M-30 28 L0 2 L30 28 Z" fill="#b45309" {...OUT} />
        <rect x="12" y="-8" width="11" height="20" fill="#94a3b8" {...OUT} />
        <g fill="#f1f5f9" stroke="#b6c2cf" strokeWidth="1.6">
          <circle cx="20" cy="-16" r="8" /><circle cx="28" cy="-27" r="11" /><circle cx="12" cy="-34" r="9" />
        </g></>);
      case 'drain': return (<>
        <rect x="-34" y="10" width="68" height="15" rx="4" fill="#334155" />
        <path d="M-22 10 v15 M-7 10 v15 M8 10 v15 M23 10 v15" stroke="#cbd5e1" strokeWidth="5" />
        <path d="M-15 10 Q0 -30 15 10 Z" fill="#6489a6" opacity="0.92" />
        <path d="M-24 -8 q6 -8 12 0 M12 -14 q6 -8 12 0" fill="none" stroke="#7fb0cc" strokeWidth="4" strokeLinecap="round" /></>);
      case 'sluice': return (<>
        <rect x="-26" y="-30" width="52" height="58" rx="4" fill="#cbd5e1" {...OUT} />
        <rect x="-17" y="-12" width="34" height="40" rx="3" fill="#475569" />
        <circle cx="0" cy="-38" r="10" fill="none" {...OUT} strokeWidth="4.4" />
        <path d="M-34 28 q10 -8 20 0 t20 0 t20 0" fill="none" stroke="#6489a6" strokeWidth="5" strokeLinecap="round" /></>);
      case 'electric': return (<>
        <path d="M-12 30 V-30 M-30 -20 h36" {...OUT} strokeWidth="5" />
        <rect x="2" y="-4" width="27" height="34" rx="3" fill="#475569" {...OUT} />
        <path d="M2 8 h27" stroke="#f59e0b" strokeWidth="5" />
        <path d="M-34 28 q10 -7 20 0 t20 0 t20 0" fill="none" stroke="#6489a6" strokeWidth="4.4" strokeLinecap="round" /></>);
      case 'lamp': return (<>
        <path d="M-6 30 V-22 q0 -10 14 -10 h10" fill="none" {...OUT} strokeWidth="5" />
        <circle cx="22" cy="-26" r="10" fill="#fde68a" stroke="#d97706" strokeWidth="3" />
        <path d="M22 -44 v-6 M36 -34 l5 -4 M8 -34 l-5 -4" stroke="#d97706" strokeWidth="3.4" strokeLinecap="round" /></>);
      case 'lantern': return (<>
        <path d="M0 -36 V-22 M-30 -36 H30" {...OUT} strokeWidth="3.6" />
        <ellipse cx="0" cy="2" rx="19" ry="24" fill="#e08a3c" {...OUT} />
        <path d="M-12 -16 q6 18 0 36 M12 -16 q-6 18 0 36 M0 -22 v48" fill="none" stroke="#b45309" strokeWidth="2.6" />
        <path d="M-6 28 h12 M0 28 v9" stroke="#b45309" strokeWidth="3.6" strokeLinecap="round" /></>);
      case 'cafe': return (<>
        <rect x="-30" y="-6" width="60" height="34" rx="3" fill="#fef3c7" {...OUT} />
        <path d="M-34 -6 L0 -30 L34 -6 Z" fill="#0f766e" {...OUT} />
        <rect x="-20" y="4" width="16" height="16" fill="#93c5fd" {...OUT} />
        <path d="M14 2 v12 a7 7 0 0 0 14 0 V2 M14 6 h14" fill="none" stroke="#92400e" strokeWidth="3.6" /></>);
      case 'house': return (<>
        <rect x="-27" y="-8" width="54" height="36" rx="3" fill="#f8fafc" {...OUT} />
        <path d="M-34 -8 L0 -34 L34 -8 Z" fill="#0f766e" {...OUT} />
        <rect x="-7" y="4" width="14" height="24" fill="#475569" />
        <rect x="-21" y="0" width="11" height="11" fill="#93c5fd" {...OUT} /></>);
      case 'undercut': return (<>
        <path d="M-36 -24 H18 L34 2 L8 10 Q26 20 20 30 H-36 Z" fill="#b49a7e" {...OUT} />
        <path d="M-36 -24 H18" stroke="#4f6d5a" strokeWidth="8" />
        <path d="M8 10 Q26 20 20 30 L36 30 V2 L34 2" fill="#6489a6" opacity="0.9" />
        <path d="M-4 -14 l8 12 l-10 10" fill="none" stroke="#3e2723" strokeWidth="3.6" strokeLinecap="round" /></>);
      case 'boat': return (<>
        <path d="M-36 6 H36 L24 24 H-22 Z" fill="#8b7355" {...OUT} />
        <path d="M-4 6 V-28 M-4 -28 L22 4 H-4" fill="none" {...OUT} strokeWidth="3.6" />
        <path d="M-4 -26 L18 2 H-4 Z" fill="#f8fafc" opacity="0.95" />
        <path d="M-36 30 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#6489a6" strokeWidth="4" strokeLinecap="round" /></>);
      case 'rice': return (<>
        <path d="M-30 28 H30" stroke="#8b7355" strokeWidth="6" strokeLinecap="round" />
        {[-20, 0, 20].map((cx, i) => (
          <g key={cx}>
            <path d={`M${cx} 28 Q${cx - 12} 0 ${cx - 18} -16 M${cx} 28 Q${cx - 2} -4 ${cx - 4} -24 M${cx} 28 Q${cx + 10} 0 ${cx + 16} -14`}
              fill="none" stroke={i === 1 ? '#a9b84e' : '#5d9c59'} strokeWidth="4.6" strokeLinecap="round" />
            <ellipse cx={cx - 4} cy="-27" rx="5" ry="10" fill="#e7c65a" transform={`rotate(-14 ${cx - 4} -27)`} />
          </g>))}</>);
      case 'jar': return (<>
        <path d="M-20 -24 h40 l7 44 q-27 13 -54 0 Z" fill="#b45309" {...OUT} />
        <ellipse cx="0" cy="-24" rx="20" ry="6" fill="#78350f" />
        <ellipse cx="0" cy="-6" rx="15" ry="4.6" fill="#93c5fd" />
        <path d="M-24 6 h48" stroke="#92400e" strokeWidth="4" opacity="0.65" /></>);
      case 'fish': return (<>
        <path d="M-34 18 q11 -8 22 0 t22 0 t22 0" fill="none" stroke="#6489a6" strokeWidth="5" strokeLinecap="round" />
        <path d="M-24 8 Q-6 -26 22 -14 Q8 8 -10 12 Q-20 12 -24 8 Z" fill="#7fb0cc" {...OUT} />
        <path d="M22 -14 l13 -10 l-2 18 Z" fill="#5e8fb0" {...OUT} />
        <circle cx="-12" cy="-6" r="2.6" fill="#1e293b" />
        <circle cx="-28" cy="-18" r="3.4" fill="#dbeafe" /><circle cx="26" cy="2" r="3" fill="#dbeafe" /></>);
      case 'cloud': return (<>
        <ellipse cx="-12" cy="2" rx="25" ry="15" fill="#f8fafc" {...OUT} />
        <ellipse cx="14" cy="-6" rx="21" ry="16" fill="#ffffff" {...OUT} />
        <ellipse cx="2" cy="10" rx="26" ry="12" fill="#f1f5f9" /></>);
      case 'wave-dike': return (<>
        {/* chan de ben trai, song cuon phia bien ben phai vo vao suon de —
            song khong ve trong than de */}
        <path d="M-38 30 L-14 -22 L6 30 Z" fill="#8b7355" {...OUT} />
        <path d="M-14 -22 L6 30" stroke="#4f6d5a" strokeWidth="7" strokeLinecap="round" />
        <path d="M36 24 Q42 -18 8 -20 Q-16 -20 -10 2 Q-6 16 8 12 Q20 8 16 -4"
          fill="none" stroke="#6489a6" strokeWidth="9" strokeLinecap="round" />
        <circle cx="26" cy="14" r="4" fill="#e0f2fe" /><circle cx="12" cy="26" r="3.4" fill="#e0f2fe" /></>);
      case 'gap-trees': return (<>
        {[-26, 26].map((cx) => (
          <g key={cx}>
            <path d={`M${cx} -8 L${cx - 14} 28 M${cx} -8 L${cx} 28 M${cx} -8 L${cx + 14} 28 M${cx} -8 V-26`}
              stroke="#5d4037" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx={cx} cy="-32" r="15" fill="#2f7d5b" {...OUT} />
          </g>))}
        <path d="M-8 26 q8 -6 16 0" fill="none" stroke="#6489a6" strokeWidth="4.4" strokeLinecap="round" /></>);
      case 'gate': return (<>
        <path d="M-30 30 V-28 M30 30 V-28" {...OUT} strokeWidth="6" />
        <g transform="rotate(-7)">
          <rect x="-28" y="-24" width="52" height="50" rx="3" fill="none" stroke="#0f766e" strokeWidth="5" />
          <path d="M-28 -8 h52 M-28 10 h52 M-11 -24 v50 M7 -24 v50" stroke="#0f766e" strokeWidth="3.4" />
        </g>
        <circle cx="18" cy="2" r="4.4" fill="#334155" /></>);
      case 'puddle': return (<>
        <path d="M-36 12 H-14 Q0 26 14 12 H36 V28 H-36 Z" fill="#94a3b8" {...OUT} />
        <ellipse cx="0" cy="15" rx="17" ry="7" fill="#6489a6" />
        <path d="M-30 2 h18 M14 2 h18" stroke="#f8fafc" strokeWidth="5" strokeDasharray="10 6" /></>);
      case 'plane': return (<>
        <path d="M-36 6 Q0 -8 34 -4 L38 2 Q10 12 -22 14 Z" fill="#f8fafc" {...OUT} />
        <path d="M-4 2 L-16 22 h12 L8 6 M-28 8 l-8 -14 h10 l8 10" fill="#93aabd" {...OUT} />
        <g fill="#93c5fd"><circle cx="-8" cy="2" r="2.6" /><circle cx="2" cy="1" r="2.6" /><circle cx="12" cy="0" r="2.6" /></g></>);
      case 'kite': return (<>
        <path d="M0 -34 L24 -8 L0 22 L-24 -8 Z" fill="#e08a3c" {...OUT} />
        <path d="M0 -34 V22 M-24 -8 H24" stroke="#b45309" strokeWidth="2.8" />
        <path d="M0 22 q-10 10 2 16" fill="none" {...OUT} strokeWidth="3" /></>);
      case 'chickens': return (<>
        {[[-18, 6], [14, -2]].map(([cx, cy], i) => (
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx="15" ry="11" fill="#f8fafc" {...OUT} />
            <circle cx={cx + 13} cy={cy - 9} r="7" fill="#ffffff" {...OUT} />
            <path d={`M${cx + 19} ${cy - 9} l8 3 l-8 3 M${cx - 14} ${cy - 4} l-9 -8 M${cx - 4} ${cy + 10} v9 M${cx + 6} ${cy + 10} v9`}
              fill="none" stroke="#d97706" strokeWidth="3.4" strokeLinecap="round" />
            <circle cx={cx + 11} cy={cy - 17} r="3.6" fill="#c96a1e" />
          </g>))}</>);
      case 'leak': return (<>
        <path d="M-36 28 L-14 -24 H16 L36 28 Z" fill="#8b7355" {...OUT} />
        <path d="M-14 -24 H16" stroke="#4f6d5a" strokeWidth="8" strokeLinecap="round" />
        <path d="M2 -18 l7 14 l-9 12 l8 14" fill="none" stroke="#3e2723" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M4 8 q14 4 18 16" fill="none" stroke="#6489a6" strokeWidth="5" strokeLinecap="round" />
        <circle cx="24" cy="26" r="3.6" fill="#93c5fd" /></>);
      default: return (<>
        <circle cx="0" cy="-6" r="17" fill="#fef3c7" {...OUT} />
        <path d="M0 12 v16 M-14 28 h28" {...OUT} strokeWidth="4.4" />
        <circle cx="0" cy="-6" r="5" fill="#d97706" /></>);
    }
  })();
  return (
    <g transform={`translate(${x * 8} ${y * 4.5})`} aria-hidden="true">
      {/* Đĩa pictogram thu 40 -> 30 và nhạt hơn (P1 T3-01): bớt che
          người/cảnh thật phía sau; vùng chạm là nút HTML riêng, không đổi. */}
      <circle r="30" fill="#ffffff" opacity="0.22" />
      <circle r="30" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.45" />
      {body}
    </g>
  );
}

const SCENES: Record<HazardKind, (p: { t: number }) => ReactNode> = {
  'mountain-flood': MountainFlood, landslide: Landslide, frost: Frost,
  'urban-flood': UrbanFlood, 'riverbank-erosion': RiverbankErosion, salinity: Salinity,
  'coastal-erosion': CoastalErosion, subsidence: Subsidence,
  'drought-salinity': DroughtSalinity, 'tide-rain-flood': TideRainFlood,
};
const HAZARD_LABEL: Record<HazardKind, string> = {
  'mountain-flood': 'mưa lũ vùng núi, nước khe dâng qua đường',
  landslide: 'sườn dốc vùng núi sau mưa',
  frost: 'vùng núi cao trong đợt lạnh mạnh',
  'urban-flood': 'khu phố ven kênh trong buổi nước lên',
  'riverbank-erosion': 'bờ sông bị khoét hàm ếch, nứt mép bờ',
  salinity: 'nước mặn lan qua cống vào ruộng lúa',
  'coastal-erosion': 'sóng biển vỗ bờ, rừng ngập mặn chắn sóng',
  subsidence: 'nhà và đê lún xuống so với cột mốc, máy bơm nước ngầm',
  'drought-salinity': 'đồng khô nứt, chum nước cạn dần dưới nắng gắt',
  'tide-rain-flood': 'nước sông cao ngoài bờ bao và mưa làm úng trong đồng',
};

export function SceneStage(props: SceneStageProps) {
  // Sàn hiện tượng 0,34: hậu quả tốt (sceneLevel thấp) làm hiện tượng nhẹ
  // đi chứ KHÔNG xóa/hồi phục sai — băng còn trên mái/cây, nhà đã lún không
  // nâng lại, nắng hạn/chum cạn còn, triều còn sát bờ bao nhưng thấp hơn.
  const t = Math.max(0.34, clamp01(props.intensity));
  const Scene = SCENES[props.hazard] ?? MountainFlood;
  const levelWord = t <= 0.34 ? 'mức nhẹ' : t < 0.68 ? 'mức trung bình' : 'mức nặng';
  return (
    <figure className="gm-scene-wrap" style={{ margin: 0 }}>
      <div className="gm-scene-stage" data-hazard={props.hazard} data-mini={props.mini ? 'true' : undefined}>
        <svg className="gm-scene-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"
          role="img" aria-label={`Cảnh mô phỏng học tập: ${HAZARD_LABEL[props.hazard] ?? ''}, ${levelWord}`}>
          <Scene t={t} />
          {!props.mini && (props.placements ?? []).map((p) => (
            <PlacementMark key={p.id} p={p} showMarker={Boolean(props.showPlacementMarkers)} />
          ))}
          {!props.mini && (props.hotspots ?? []).map((h) => (
            <HotspotObject key={h.id} h={h} hazard={props.hazard} t={t} />
          ))}
        </svg>
        <span className="gm-scene-badge">MÔ PHỎNG HỌC TẬP</span>
        {props.provinceName && !props.mini && <span className="gm-scene-province">{props.provinceName}</span>}
        {!props.mini && (props.hotspots ?? []).map((h, i) => {
          const { x, y } = displayPos(h, props.hazard, t); // trùng tâm vật SVG vẽ ở trên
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

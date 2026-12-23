import type { CSSProperties } from 'react';

/**
 * Lớp chi tiết đời thật Cần Thơ (GreenMap 0.3.6) cho 3 cảnh:
 * UrbanFlood (Canh triều qua phố), RiverbankErosion (Kỹ sư bờ sông),
 * Salinity (Cổng nước ngọt). Điều phối chèn vào lớp giữa cảnh (sau nền,
 * trước nhân vật/hotspot) trong viewBox 800×450 của SceneStage.
 *
 * - t: intensity 0.34..1 (kẹp lại cho chắc). Chi tiết theo t dùng
 *   class gm-scene-anim (+ gm-scene-lean/gm-scene-center khi quay).
 * - Vector thuần, deterministic (không Math.random), không chữ/số/logo,
 *   không người trong nước hay đứng mép sụp, không màu phán xét.
 * - Chi tiết lớn đặt cách tâm hotspot ≥55px (px = x%*8, y%*4.5) và
 *   không chồng nhóm nhân vật; ngoại lệ duy nhất là thang sắt mảnh
 *   gắn sát thân cống Salinity theo đặc tả (không che tâm cống).
 * - Mỗi cảnh ≤60 phần tử SVG khi render.
 */

const clampT = (t: number): number =>
  Number.isFinite(t) ? Math.min(1, Math.max(0.34, t)) : 0.34;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tr = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });
const rot = (deg: number): CSSProperties => ({ transform: `rotate(${deg}deg)` });

/* ---------- chi tiết dùng chung ---------- */

/** Dừa ven kênh: thân cong, tàu lá xòe, buồng trái; nghiêng nhẹ theo t. */
function Palm({ x, y, s = 1, t, flip = false }: { x: number; y: number; s?: number; t: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 3.2, t))}>
        <path d="M0 0 Q6 -52 16 -96" fill="none" stroke="#6d5640" strokeWidth="7" strokeLinecap="round" />
        <path d="M16 -96 Q-22 -118 -48 -102 M16 -96 Q-8 -128 -34 -126 M16 -96 Q14 -132 34 -134
                 M16 -96 Q44 -122 66 -108 M16 -96 Q50 -104 62 -84 M16 -96 Q-26 -100 -40 -80"
          fill="none" stroke="#4f7d5a" strokeWidth="6" strokeLinecap="round" />
        <circle cx="10" cy="-88" r="6" fill="#8a6d3b" />
        <circle cx="22" cy="-86" r="5.4" fill="#a07c42" />
      </g>
    </g>
  );
}

/** Bụi dừa nước/bần ven bờ: tàu lá dựng từ gốc, rễ/gốc ngập mép nước. */
function NipaClump({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(-1.6, 2.4, t))}>
        <path d="M0 0 Q-26 -34 -40 -58 M0 0 Q-12 -42 -16 -72 M0 0 Q0 -48 6 -78
                 M0 0 Q14 -42 28 -64 M0 0 Q28 -28 44 -44"
          fill="none" stroke="#3f7250" strokeWidth="6" strokeLinecap="round" />
        <path d="M-24 2 Q0 -8 26 2 L20 10 H-18 Z" fill="#5d4a33" />
      </g>
    </g>
  );
}

/** Ghe nhỏ/ghe tam bản đậu bến: thân cong, mui vòm, mái chèo gác; nhấp nhô theo t. */
function Sampan({ x, y, s = 1, t, load = false }: { x: number; y: number; s?: number; t: number; load?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim" style={tr(0, lerp(3, -6, t))}>
        {load
          ? <path d="M-30 -12 Q-18 -30 -4 -16 Q8 -32 22 -15 Q30 -24 36 -12 Z" fill="#d9c08a" stroke="#a98c52" strokeWidth="2.4" />
          : <path d="M-16 -12 Q0 -34 20 -12 Z" fill="#b49a7e" stroke="#8b7355" strokeWidth="2.4" />}
        <path d="M-52 -12 Q0 4 54 -12 L42 8 Q0 20 -40 8 Z" fill="#7a5c3e" stroke="#5d4037" strokeWidth="2.6" />
        <path d="M-52 -12 Q0 4 54 -12" fill="none" stroke="#a98c52" strokeWidth="4" />
        <path d="M34 -10 L58 16 M58 16 l8 2 l-4 8 l-8 -4 Z" fill="none" stroke="#5d4037" strokeWidth="4" strokeLinecap="round" />
        <path d="M-38 22 q14 -6 28 0 t28 0 t28 0" fill="none" stroke="#cfe3ef" strokeWidth="3.4" strokeLinecap="round" opacity="0.85" />
      </g>
    </g>
  );
}

/* ================= UrbanFlood — Canh triều qua phố =================
   Hotspot (px): 736/378, 240/392, 456/342, 624/315, 112/324, 352/315.
   Nhân vật ~662/338 (nhóm x≈600–730). Chi tiết lớn nằm ở tầng mái/trời,
   mặt tiền trái–giữa và vỉa hè x≈505–570, đều cách tâm hotspot ≥55px. */
export function UrbanFloodDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* dây điện chằng chịt võng giữa hai cột, tầng trời trên mái phố */}
      <g className="gm-scene-anim" style={tr(0, lerp(0, 3, t))} fill="none" stroke="#3f4a56" strokeWidth="2.6">
        <path d="M16 104 Q280 146 545 100 Q680 82 800 96
                 M16 122 Q270 166 545 120 Q690 104 800 116
                 M16 92 Q300 118 545 84
                 M120 128 Q300 196 470 138 M545 108 Q640 160 740 128" />
      </g>
      {/* cột điện trái + xà ngang */}
      <path d="M16 300 V96 M-6 108 H40 M-2 126 H36" stroke="#5d4a33" strokeWidth="7" strokeLinecap="round" fill="none" />
      {/* cột điện phải ở khe giữa hai dãy nhà + biến áp treo */}
      <path d="M545 336 V88 M518 102 H574 M524 122 H568" stroke="#5d4a33" strokeWidth="7" strokeLinecap="round" fill="none" />
      <rect x="552" y="130" width="27" height="36" rx="4" fill="#7d8a96" stroke="#556270" strokeWidth="2.4" />
      <path d="M558 130 v-8 M566 130 v-8 M574 130 v-8" stroke="#556270" strokeWidth="3.4" strokeLinecap="round" />

      {/* mái tôn dốc trên nhà ống phải + đường gợn sóng tôn */}
      <path d="M680 180 L734 148 L788 180 Z" fill="#9a6a58" />
      <path d="M700 169 l10 -6 M722 157 l10 -6 M744 157 l10 6 M766 169 l10 6" stroke="#7c5243" strokeWidth="3" strokeLinecap="round" />
      {/* bồn nước trên mái bằng nhà giữa-phải */}
      <path d="M606 122 l4 -12 M636 122 l-4 -12" stroke="#556270" strokeWidth="4" strokeLinecap="round" />
      <rect x="600" y="84" width="42" height="28" rx="7" fill="#b8c4cc" stroke="#7d8a96" strokeWidth="2.4" />
      <ellipse cx="621" cy="84" rx="21" ry="6" fill="#cfd9de" stroke="#7d8a96" strokeWidth="2" />

      {/* biển hiệu ngang không chữ trên mặt tiền giữa-trái */}
      <rect x="176" y="260" width="78" height="27" rx="5" fill="#f3e5c3" stroke="#a98c52" strokeWidth="2.4" />
      <path d="M186 274 h34 M228 267 a7 7 0 1 0 0.1 0 M242 274 h6" stroke="#b0764a" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      {/* biển hiệu dọc không chữ, đung đưa rất nhẹ theo t */}
      <g className="gm-scene-anim gm-scene-center" style={rot(lerp(0, 2.2, t))}>
        <rect x="268" y="178" width="25" height="72" rx="6" fill="#5f8577" stroke="#46665a" strokeWidth="2.4" />
        <circle cx="280" cy="196" r="6.4" fill="#f3e5c3" />
        <path d="M274 216 h13 M274 230 h13" stroke="#f3e5c3" strokeWidth="4.4" strokeLinecap="round" />
      </g>
      <g className="gm-scene-anim gm-scene-center" style={rot(lerp(0, -2, t))}>
        <rect x="498" y="164" width="25" height="66" rx="6" fill="#c4a15a" stroke="#9c7f42" strokeWidth="2.4" />
        <path d="M504 182 h13 M504 196 h13 M511 206 v14" stroke="#f7efda" strokeWidth="4.4" strokeLinecap="round" />
      </g>

      {/* mái hiên tôn gợn sóng nhà ống trái + cửa cuốn hé */}
      <path d="M14 302 L92 286 L92 300 L14 316 Z" fill="#8fa3ad" />
      <path d="M26 301 l0 12 M42 298 l0 12 M58 295 l0 12 M74 292 l0 12" stroke="#6e828d" strokeWidth="3" />
      <rect x="30" y="316" width="40" height="54" rx="3" fill="#aebfc7" stroke="#7d8a96" strokeWidth="2.2" />
      <path d="M30 330 h40 M30 344 h40 M30 358 h40" stroke="#8fa3ad" strokeWidth="3" />
      {/* bao cát chắn cửa: hàng trên rõ dần khi triều cao */}
      <path d="M18 370 q10 -13 24 -5 q12 -10 24 -2 q12 -6 18 7 Z" fill="#c9b083" stroke="#a98c52" strokeWidth="2.4" />
      <path className="gm-scene-anim" opacity={lerp(0.3, 1, t)}
        d="M28 358 q10 -12 22 -4 q12 -9 22 0 q8 6 2 10 H34 q-10 -1 -6 -6 Z" fill="#d9c08a" stroke="#a98c52" strokeWidth="2.4" />

      {/* mái hiên tôn + cửa nhà ống giữa-trái */}
      <path d="M166 310 L264 292 L264 307 L166 325 Z" fill="#a97a63" />
      <path d="M184 307 l0 13 M204 303 l0 13 M224 300 l0 13 M244 296 l0 13" stroke="#86604d" strokeWidth="3" />
      <rect x="196" y="322" width="38" height="48" rx="3" fill="#6e5a4a" stroke="#544334" strokeWidth="2.2" />
      <circle cx="227" cy="347" r="3" fill="#d9c08a" />

      {/* cây phượng vỉa hè: tán hoa cam, thân ở mép đường trái-giữa */}
      <path d="M300 372 L297 316 M298 332 L278 306 M298 324 L320 300" fill="none" stroke="#5d4037" strokeWidth="7" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 3.6, t))}>
        <circle cx="272" cy="288" r="24" fill="#d97742" />
        <circle cx="326" cy="284" r="25" fill="#e08a4c" />
        <circle cx="299" cy="262" r="27" fill="#cf6f38" />
        <path d="M282 272 q6 -5 12 0 M308 258 q6 -5 12 0 M318 292 q6 -5 12 0" stroke="#f2c184" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>

      {/* xe máy dựng chống nghiêng trên vỉa hè cao, không người lái */}
      <g transform="translate(534 322)">
        <circle cx="-30" cy="28" r="14" fill="none" stroke="#2b3440" strokeWidth="6" />
        <circle cx="34" cy="28" r="14" fill="none" stroke="#2b3440" strokeWidth="6" />
        <path d="M-30 28 L-8 -4 H22 L34 28 M-8 -4 L4 28 M22 -4 l9 -17 M31 -21 h11 M-16 28 l-8 13"
          fill="none" stroke="#7a6a8f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="-24" y="-13" width="34" height="9" rx="4.5" fill="#3a4450" />
      </g>

      {/* cầu bê tông nhỏ xa qua kênh phải + lan can */}
      <path d="M738 318 Q768 302 800 312 L800 326 Q768 315 738 330 Z" fill="#aebfc7" stroke="#7d8a96" strokeWidth="2.4" />
      <path d="M742 312 Q768 298 798 306 M752 308 v10 M770 304 v10 M788 306 v10"
        fill="none" stroke="#7d8a96" strokeWidth="3.4" strokeLinecap="round" />
      {/* ghe nhỏ đậu kênh góc phải-dưới, dâng theo triều */}
      <Sampan x={766} y={424} s={0.62} t={t} />
    </g>
  );
}

/* ================= RiverbankErosion — Kỹ sư bờ sông =================
   Hotspot (px): 400/261, 488/329, 288/216, 656/396, 144/189, 64/243.
   Nhân vật ~232/234 (nhóm x≈180–285, trên mặt bờ). Chi tiết lớn ở
   nền xa trái, tiền cảnh trong bờ (x<175, y>290) và bờ xa sông phải. */
export function RiverbankDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* vườn cây ăn trái phía trong: tán tròn mít/xoài nền xa trái + giữa */}
      <path d="M16 232 L14 196 M14 208 L0 192 M14 202 L30 188" fill="none" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 2.6, t))}>
        <circle cx="-4" cy="176" r="22" fill="#4f7d5a" />
        <circle cx="34" cy="172" r="23" fill="#5d8a66" />
        <circle cx="15" cy="152" r="24" fill="#47714f" />
      </g>
      <path d="M348 234 L346 202 M347 212 L330 196 M347 206 L364 192" fill="none" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 4.2, t))}>
        <circle cx="324" cy="182" r="22" fill="#5d8a66" />
        <circle cx="370" cy="180" r="23" fill="#4f7d5a" />
        <circle cx="347" cy="160" r="25" fill="#527f5c" />
        <circle cx="334" cy="188" r="5" fill="#c9a84c" />
        <circle cx="362" cy="196" r="5" fill="#c9a84c" />
      </g>

      {/* nhà sàn ven sông nền xa: cột sàn, mái lá, vách ván */}
      <path d="M44 216 V192 M78 216 V192 M110 216 V192" stroke="#6d5640" strokeWidth="5" strokeLinecap="round" />
      <rect x="36" y="152" width="82" height="42" rx="3" fill="#e8dcc4" stroke="#a98c52" strokeWidth="2.2" />
      <path d="M28 154 L77 118 L126 154 Z" fill="#a98c52" />
      <path d="M48 143 l8 -6 M70 131 l8 -6 M92 133 l8 5 M108 145 l8 5" stroke="#866e3e" strokeWidth="3" strokeLinecap="round" />
      <rect x="66" y="166" width="20" height="28" rx="2" fill="#6e5a4a" />
      <rect x="42" y="162" width="15" height="15" rx="2" fill="#bcd3de" stroke="#7d8a96" strokeWidth="1.8" />
      <rect x="96" y="162" width="15" height="15" rx="2" fill="#bcd3de" stroke="#7d8a96" strokeWidth="1.8" />

      {/* lối đá trong bờ, xa mép sụp */}
      <path d="M118 266 q14 -7 28 0 q-14 7 -28 0 M152 274 q14 -7 28 0 q-14 7 -28 0"
        fill="#c4b49a" stroke="#a58e74" strokeWidth="2" />

      {/* mương nhỏ trong bờ + cầu khỉ/cầu ván phía trong, an toàn xa mép sông */}
      <path d="M8 344 Q88 322 176 342 L176 366 Q88 384 8 366 Z" fill="#7d9db0" opacity="0.9" />
      <path d="M22 350 q16 -7 32 0 t32 0 t32 0" fill="none" stroke="#d7e7ef" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M24 330 Q92 306 164 328" fill="none" stroke="#8a6a48" strokeWidth="9" strokeLinecap="round" />
      <path d="M40 326 l4 12 M68 318 l3 13 M96 315 l2 13 M124 318 l1 13 M148 324 l0 12" stroke="#6d5136" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M30 330 V296 M158 328 V294 M30 298 Q94 282 158 296" fill="none" stroke="#6d5640" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M14 318 q4 -14 12 -20 M168 316 q6 -13 14 -18" fill="none" stroke="#5d8a66" strokeWidth="4.4" strokeLinecap="round" />

      {/* hàng dừa nước/bần bờ xa bên kia sông */}
      <NipaClump x={576} y={272} s={0.82} t={t} />
      <NipaClump x={656} y={266} s={0.92} t={t} />
      <NipaClump x={738} y={272} s={0.82} t={t} />
      {/* bụi bần mép nước gần, lệch khỏi tâm hotspot xoáy bờ */}
      <NipaClump x={548} y={356} s={0.66} t={t} />

      {/* ghe tam bản đậu bến, mui vòm, nhấp nhô theo t */}
      <Sampan x={622} y={318} s={0.94} t={t} />
      <path d="M574 306 q-16 -4 -26 6" fill="none" stroke="#8a6a48" strokeWidth="3.4" strokeLinecap="round" />

      {/* lưới cá phơi trên sào bờ xa phải */}
      <path d="M708 332 V272 M788 332 V272 M708 276 H788" fill="none" stroke="#6d5640" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M712 280 L784 280 L778 326 Q748 336 718 326 Z" fill="#dfe8dd" opacity="0.55" />
      <path d="M712 280 l18 46 M730 280 l16 48 M748 280 l14 48 M766 280 l12 46 M784 280 l-14 46 M766 280 l-16 48 M748 280 l-18 46 M730 280 l-14 44
               M714 294 H782 M716 310 H780"
        fill="none" stroke="#8aa48f" strokeWidth="2.2" />
      <circle cx="724" cy="278" r="4" fill="#c9a84c" />
      <circle cx="748" cy="278" r="4" fill="#c9a84c" />
      <circle cx="772" cy="278" r="4" fill="#c9a84c" />
    </g>
  );
}

/* ================= Salinity — Cổng nước ngọt =================
   Hotspot (px): 416/306, 640/392, 232/302, 128/405, 640/162, 64/324.
   Nhân vật ~548/318 (nhóm x≈490–615). Chi tiết lớn ở bờ kênh trái,
   nền trời/ruộng và tiền cảnh phải; thang cống mảnh gắn thân cống. */
export function SalinityDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* nhà mái tôn ven kênh, bờ xa trái trên mặt nước mặn */}
      <rect x="52" y="208" width="76" height="44" rx="3" fill="#f0e6d2" stroke="#a98c52" strokeWidth="2.2" />
      <path d="M44 210 L90 180 L136 210 Z" fill="#9aa7ae" />
      <path d="M62 200 l9 -6 M84 188 l9 -5 M104 190 l9 6 M120 201 l8 5" stroke="#77848c" strokeWidth="3" strokeLinecap="round" />
      <rect x="80" y="222" width="19" height="30" rx="2" fill="#6e5a4a" />
      <rect x="58" y="216" width="14" height="14" rx="2" fill="#bcd3de" stroke="#7d8a96" strokeWidth="1.8" />
      <rect x="108" y="216" width="14" height="14" rx="2" fill="#bcd3de" stroke="#7d8a96" strokeWidth="1.8" />

      {/* hàng dừa dọc kênh + mép ruộng, tán trên tầng trời */}
      <Palm x={172} y={256} s={0.94} t={t} />
      <Palm x={328} y={318} s={1.02} t={t} flip />
      <Palm x={460} y={318} s={0.86} t={t} />
      <Palm x={774} y={318} s={0.98} t={t} flip />

      {/* bụi bần/dừa nước ven kênh mặn, bờ trái */}
      <NipaClump x={24} y={292} s={0.72} t={t} />
      <NipaClump x={188} y={372} s={0.62} t={t} />

      {/* ghe chở lúa trên kênh mặn: đống bao lúa, dâng theo t */}
      <Sampan x={140} y={282} s={0.9} t={t} load />
      <path d="M96 300 V322 M184 298 V318" stroke="#6d5640" strokeWidth="5" strokeLinecap="round" />

      {/* lan can trên nóc cống bê tông (trên tay quay hiện có) */}
      <path d="M198 222 H266 M202 222 v-16 M224 222 v-16 M246 222 v-16 M264 222 v-16 M198 206 H266"
        fill="none" stroke="#66727c" strokeWidth="4" strokeLinecap="round" />
      {/* thang sắt mảnh áp hông phải thân cống, không che tâm cống */}
      <path d="M272 254 V334 M284 254 V334 M272 268 h12 M272 284 h12 M272 300 h12 M272 316 h12"
        fill="none" stroke="#66727c" strokeWidth="3.6" strokeLinecap="round" />

      {/* bờ bao ruộng tiền cảnh + khóm lúa non hai phía */}
      <path d="M306 430 H578 M696 430 H796" stroke="#8a6a48" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M430 450 L486 398 M700 450 L726 402" stroke="#a58e74" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M340 428 q-8 -24 -18 -34 M340 428 q-2 -26 -4 -40 M340 428 q8 -24 18 -32
               M392 428 q-8 -24 -18 -34 M392 428 q-2 -26 -4 -40 M392 428 q8 -24 18 -32
               M528 428 q-8 -24 -18 -34 M528 428 q-2 -26 -4 -40 M528 428 q8 -24 18 -32"
        fill="none" stroke="#5d9c59" strokeWidth="5.4" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 5, t))}>
        <path d="M742 428 q-8 -24 -18 -34 M742 428 q-2 -26 -4 -40 M742 428 q8 -24 18 -32"
          fill="none" stroke="#6aa862" strokeWidth="5.4" strokeLinecap="round" />
      </g>

      {/* bể trữ nước ngọt trên chân đế + chum nhỏ cạnh nhà phải */}
      <path d="M726 412 l6 -26 M772 412 l-6 -26 M724 400 H774" stroke="#66727c" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      <rect x="716" y="344" width="66" height="44" rx="9" fill="#b8c4cc" stroke="#7d8a96" strokeWidth="2.6" />
      <ellipse cx="749" cy="344" rx="33" ry="8" fill="#cfd9de" stroke="#7d8a96" strokeWidth="2.2" />
      <path d="M716 366 h66" stroke="#93a5ae" strokeWidth="4" />
      <path d="M782 386 h14 l4 24 q-11 7 -22 0 Z" fill="#b0764a" stroke="#8a5a36" strokeWidth="2.2" />
    </g>
  );
}

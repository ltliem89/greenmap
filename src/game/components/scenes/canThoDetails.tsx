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
 * - Chi tiết trang trí đặt cách tâm hotspot ≥55px (px = x%*8, y%*4.5),
 *   không chồng nhóm nhân vật. Ngoại lệ có chủ đích: vật thật tại
 *   hotspot tủ điện UrbanFlood (tâm 456/342 = 57%/76%) và thang sắt
 *   mảnh gắn thân cống Salinity — vật vẽ thật, vòng chạm mọi điểm
 *   vẫn giống hệt nhau nên không lộ đáp án.
 * - Tiểu vùng: ngập = trung tâm cũ ven sông Hậu/kênh đô thị (hẻm
 *   trũng ngập, trục đường cao khô, ghe chỉ trong kênh); sạt bờ =
 *   đường ven sông/kênh trong đê trung tâm (nhựa/vỉa hè/lan can/kè
 *   đá, không làng quê); mặn = hạ lưu ven biển Sóc Trăng cũ (lúa
 *   vàng cháy mép, nước mặn không màu — che lưỡi tím của nền bằng
 *   lớp đất/nước trung tính + cột đo giọt nước không số).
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
   Nhân vật ~662/338 trên trục đường cao khô (nhóm x≈600–730, cách tủ
   điện ≥140px). Kênh/sông Hậu ở phải (mép kè chéo 660/450–770/300,
   tâm tràn bờ 736/378 nằm trong kênh, ghe đậu trong kênh); hẻm trũng
   ngập ở miệng hẻm x≈462–545; tủ điện thật tại tâm 456/342. */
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

      {/* cay bang via he la xanh tan tang (khop hotspot cay-bang 352,315;
          khong tan phuong hoa cam sai mua mua/ngap) */}
      <path d="M300 372 L297 316 M298 332 L276 310 M298 324 L322 304" fill="none" stroke="#5d4037" strokeWidth="7" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 3.6, t))}>
        <ellipse cx="272" cy="300" rx="34" ry="13" fill="#4f7d5b" />
        <ellipse cx="326" cy="292" rx="36" ry="14" fill="#5d8a66" />
        <ellipse cx="299" cy="270" rx="38" ry="15" fill="#46685c" />
        <ellipse cx="299" cy="248" rx="28" ry="12" fill="#527f5c" />
      </g>

      {/* hẻm trũng giữa hai dãy nhà ống: nền hẻm thấp, miệng hẻm đọng nước */}
      <path d="M478 252 H532 L560 400 H462 Z" fill="#6b7a86" />
      <path d="M482 340 H540 L552 400 H470 Z" fill="#7fa3ba" opacity="0.8" />
      <path d="M478 252 L462 400 M532 252 L560 400 M486 300 H526" fill="none" stroke="#4c5a66" strokeWidth="3.4" />
      {/* trục đường cao khô phía phải: mặt vỉa hè sáng, bó vỉa + bậc ramp,
          nhóm nhân vật đứng trên đây, xa miệng hẻm/tủ điện */}
      <path d="M556 372 H706 L694 336 H566 Z" fill="#d7dee5" opacity="0.92" />
      <path d="M556 372 H706 M588 338 L584 370 M626 338 L624 370 M664 338 L666 370" fill="none" stroke="#9fb0bc" strokeWidth="3.2" />
      {/* kênh đô thị/sông Hậu phía phải: mép kè chéo, lan can kè, mặt nước
          trong kênh (vẽ lại trên mặt đường nền để ghe/nước không nằm trên phố) */}
      <path d="M660 450 L770 300 H800 V450 Z" fill="#5e8fb0" />
      <path d="M700 420 q16 -7 32 0 t32 0 M730 372 q14 -6 28 0 t28 0" fill="none" stroke="#cfe3ef" strokeWidth="3.6" strokeLinecap="round" opacity="0.9" />
      <path d="M660 450 L770 300" fill="none" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
      <path d="M674 436 L782 288 M690 416 l-8 10 M716 380 l-8 10 M742 344 l-8 10 M766 312 l-8 10"
        fill="none" stroke="#66727c" strokeWidth="3.6" strokeLinecap="round" />

      {/* xe máy dựng miệng hẻm, bánh chạm mép nước, không người lái */}
      <g transform="translate(534 322)">
        <circle cx="-30" cy="28" r="14" fill="none" stroke="#2b3440" strokeWidth="6" />
        <circle cx="34" cy="28" r="14" fill="none" stroke="#2b3440" strokeWidth="6" />
        <path d="M-30 28 L-8 -4 H22 L34 28 M-8 -4 L4 28 M22 -4 l9 -17 M31 -21 h11 M-16 28 l-8 13"
          fill="none" stroke="#7a6a8f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="-24" y="-13" width="34" height="9" rx="4.5" fill="#3a4450" />
      </g>

      {/* P0 tủ điện thật tại tâm hotspot 456/342 (57%/76%): cột bê tông +
          xà + dây đấu xuống tủ, tủ thép 420–484 × 298–396, biển tam giác
          cảnh báo điện treo trên cột (vật thật trong cảnh; vòng chạm mọi
          hotspot vẫn giống hệt nhau). Chân tủ/pole ngập trong vũng nước
          miệng hẻm ở mọi mức t; nhân vật ở x≈600–730, không đứng cạnh tủ. */}
      <path d="M434 402 V168 M404 188 H464 M412 210 H456" fill="none" stroke="#8a949c" strokeWidth="9" strokeLinecap="round" />
      <path d="M464 188 Q508 232 490 296 M404 188 Q382 224 394 262" fill="none" stroke="#3f4a56" strokeWidth="3" />
      <circle cx="410" cy="182" r="4.4" fill="#e8eef2" stroke="#66727c" strokeWidth="2" />
      <circle cx="458" cy="182" r="4.4" fill="#e8eef2" stroke="#66727c" strokeWidth="2" />
      <path d="M434 240 H410" stroke="#66727c" strokeWidth="4" strokeLinecap="round" />
      <path d="M410 240 L391 272 H429 Z" fill="#f2c14e" stroke="#37434d" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M413 250 l-7 11 h6 l-4 8 10 -12 h-6 l4 -7 Z" fill="#37434d" />
      <rect x="420" y="298" width="64" height="98" rx="5" fill="#5b6b76" stroke="#37434d" strokeWidth="3" />
      <rect x="413" y="289" width="78" height="12" rx="4" fill="#47555f" stroke="#37434d" strokeWidth="2.4" />
      <path d="M452 301 V393 M426 316 h20 M426 326 h20 M458 316 h20 M458 326 h20" fill="none" stroke="#37434d" strokeWidth="3" />
      <circle cx="446" cy="348" r="3.6" fill="#d7dee5" />
      <path d="M420 374 h64" stroke="#d9a441" strokeWidth="9" />
      <path d="M428 379 l8 -10 M446 379 l8 -10 M464 379 l8 -10" stroke="#37434d" strokeWidth="4" />
      <g className="gm-scene-anim" style={tr(0, lerp(4, -12, t))}>
        <path d="M398 390 Q456 376 514 390 L508 424 Q456 436 404 424 Z" fill="#6489a6" opacity="0.9" />
        <path d="M416 398 q14 -6 28 0 t28 0 t28 0" fill="none" stroke="#e6f0f6" strokeWidth="3.6" strokeLinecap="round" />
      </g>

      {/* cầu bê tông nhỏ xa qua kênh phải + lan can */}
      <path d="M738 318 Q768 302 800 312 L800 326 Q768 315 738 330 Z" fill="#aebfc7" stroke="#7d8a96" strokeWidth="2.4" />
      <path d="M742 312 Q768 298 798 306 M752 308 v10 M770 304 v10 M788 306 v10"
        fill="none" stroke="#7d8a96" strokeWidth="3.4" strokeLinecap="round" />
      {/* ghe nhỏ đậu TRONG kênh phải-dưới (thân 729–787, mép kè tại y=420 là x≈683), dâng theo triều */}
      <Sampan x={758} y={420} s={0.55} t={t} />
    </g>
  );
}

/* ================= RiverbankErosion — Kỹ sư bờ sông =================
   Tiểu vùng: đường ven sông/kênh TRONG ĐÊ khu trung tâm cũ — nhà ống,
   vỉa hè, đường nhựa, lan can, cống thoát, kè đá, mốc cảnh báo; KHÔNG
   nhà sàn/vườn/cầu khỉ/lưới cá làng quê.
   Hotspot (px): 400/261, 488/329, 288/216, 656/396, 144/189, 64/243.
   Nhân vật ~232/234 trên vỉa hè phía trong đê, xa mép nứt (400/261). */
export function RiverbankDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* nhà ống trung tâm phía trong đê (che nhà sàn của nền), mặt tiền + cửa cuốn */}
      <rect x="6" y="126" width="104" height="90" fill="#e9dfc9" stroke="#a98c52" strokeWidth="2.2" />
      <rect x="118" y="102" width="112" height="114" fill="#dfe7ec" stroke="#8fa3ad" strokeWidth="2.2" />
      <path d="M6 126 h104 M118 102 h112 M24 150 h28 M66 150 h28 M136 128 h30 M182 128 h30 M136 158 h30 M182 158 h30"
        fill="none" stroke="#7d8a96" strokeWidth="5" />
      <rect x="28" y="182" width="52" height="34" fill="#aebfc7" stroke="#7d8a96" strokeWidth="2" />
      <path d="M28 193 h52 M28 204 h52" stroke="#8fa3ad" strokeWidth="3" />
      <rect x="150" y="186" width="34" height="30" fill="#6e5a4a" />

      {/* vỉa hè phía trong đê (nhân vật đứng đây) + đường nhựa ven sông */}
      <rect x="0" y="214" width="452" height="27" fill="#c9d2da" />
      <path d="M36 216 v23 M108 216 v23 M180 216 v23 M252 216 v23 M324 216 v23 M396 216 v23" stroke="#9fb0bc" strokeWidth="3" />
      <path d="M0 241 H466 L474 276 H0 Z" fill="#4c5866" />
      <path d="M16 259 h44 M96 259 h44 M176 259 h44 M256 259 h44" stroke="#f3e5c3" strokeWidth="5" strokeLinecap="round" />
      {/* miệng cống thoát nước mặt đường, phía trong, xa vết nứt */}
      <rect x="302" y="258" width="42" height="13" rx="3" fill="#2f3a45" />
      <path d="M312 258 v13 M323 258 v13 M334 258 v13" stroke="#9fb0bc" strokeWidth="3.4" />

      {/* cây phượng hố trồng vỉa hè tại vùng hoa-phuong 144/189 */}
      <path d="M144 216 L142 190" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 2.6, t))}>
        {/* phuong hoa tan cuoi mua: la xanh xen hoa cam nhat, khong do ruc */}
        <circle cx="120" cy="176" r="21" fill="#7d9b5a" />
        <circle cx="168" cy="172" r="22" fill="#e08a4c" />
        <circle cx="144" cy="152" r="23" fill="#8aa860" />
        <circle cx="132" cy="164" r="9" fill="#d97742" opacity="0.8" />
        <circle cx="158" cy="158" r="8" fill="#d97742" opacity="0.7" />
      </g>
      {/* cây/cột ven bờ nghiêng về phía sông tại 288/216 */}
      <path d="M282 218 Q292 190 308 172" fill="none" stroke="#5d4037" strokeWidth="6.4" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(2, 6, t))}>
        <circle cx="312" cy="158" r="22" fill="#527f5c" />
        <circle cx="338" cy="172" r="18" fill="#5d8a66" />
      </g>
      {/* đèn đường đô thị phía trong đê */}
      <path d="M36 216 V150 q0 -12 16 -12 h14" fill="none" stroke="#556270" strokeWidth="5" strokeLinecap="round" />
      <circle cx="70" cy="142" r="7" fill="#f3e5c3" stroke="#a98c52" strokeWidth="2.2" />

      {/* lan can thép dọc mép kè (đoạn từ mốc cảnh báo tới đầu kè) */}
      <path d="M356 206 H452 M356 224 H452 M364 206 v34 M396 206 v34 M428 206 v34 M450 206 v40"
        fill="none" stroke="#66727c" strokeWidth="4" strokeLinecap="round" />
      {/* mốc cảnh báo sọc trắng-cam + biển tam giác, phía trong vết nứt */}
      <rect x="338" y="196" width="11" height="46" fill="#f3e5c3" stroke="#8a6a48" strokeWidth="2" />
      <path d="M338 206 l11 -7 M338 220 l11 -7 M338 234 l11 -7" stroke="#d97742" strokeWidth="4.4" />
      <path d="M343 168 L326 196 H361 Z" fill="#f2c14e" stroke="#37434d" strokeWidth="3" strokeLinejoin="round" />
      <path d="M343 178 v9 M343 191 v.1" stroke="#37434d" strokeWidth="4" strokeLinecap="round" />

      {/* kè đá chân bờ: hai đoạn trên/dưới, chừa hõm hàm ếch 488/329 lộ ra */}
      <path d="M398 284 L452 300 L462 344 L404 340 Z" fill="#93a1ab" stroke="#66727c" strokeWidth="2.4" />
      <path d="M404 398 L470 392 L470 450 H396 Z" fill="#93a1ab" stroke="#66727c" strokeWidth="2.4" />
      <path d="M408 306 l44 8 M410 326 l46 6 M404 420 h62 M402 438 h66 M428 300 l-4 38 M446 394 l2 54"
        fill="none" stroke="#66727c" strokeWidth="2.6" />

      {/* cầu đô thị xa qua sông + trụ cầu, nền phải; phao neo gần ghe đậu */}
      <path d="M556 214 H800 M556 198 H800 M584 198 v16 M640 198 v16 M696 198 v16 M752 198 v16"
        fill="none" stroke="#7d8a96" strokeWidth="5" strokeLinecap="round" />
      <path d="M612 214 v52 M724 214 v52" stroke="#8fa3ad" strokeWidth="12" />
      <g className="gm-scene-anim" style={tr(0, lerp(3, -5, t))}>
        <path d="M584 414 h30 l-6 16 h-18 Z" fill="#c96a1e" stroke="#8a5a36" strokeWidth="2.4" />
        <path d="M599 414 v-16 M590 398 h18" stroke="#66727c" strokeWidth="3.6" strokeLinecap="round" />
      </g>
    </g>
  );
}

/* ================= Salinity — Cổng nước ngọt =================
   Tiểu vùng: hạ lưu ven biển phía Sóc Trăng cũ. Hotspot (px):
   416/306, 640/392, 232/302, 128/405, 640/162, 64/324. Nhân vật
   ~548/318 (nhóm x≈490–615). Lúa vàng/cháy mép (không xanh tốt);
   nước mặn KHÔNG màu: lớp đất/nước trung tính phủ lưỡi tím của nền
   SceneStage (điều phối nên gỡ tím ở nguồn) + cột đo giọt nước. */
export function SalinityDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* phủ trung tính lên lưỡi mặn tím của nền: đất ẩm + vệt nước xám-xanh
          không màu phán xét; mặn nhận biết bằng cột đo + lúa cháy mép */}
      <path d="M196 386 Q420 356 760 392 L760 436 Q420 452 196 432 Z" fill="#a58e74" opacity="0.97" />
      <path d="M220 404 Q420 380 720 408 M260 424 Q460 404 700 426" fill="none" stroke="#7d9db0" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
      {/* chum trữ vẽ lại trên lớp phủ tại 636/392 (khớp be-tru-can 640/392) */}
      <path d="M612 358 h48 l8 52 q-32 16 -64 0 Z" fill="#b45309" stroke="#8a5a36" strokeWidth="2.4" />
      <ellipse className="gm-scene-anim" cx="636" cy={lerp(368, 394, t)} rx="19" ry="6" fill="#93c5fd" />
      {/* cột đo mô phỏng: bảng giọt nước + vạch chia không số, kim theo t;
          chỉ số dựng sẵn trong game, không phải ngưỡng đo ngoài đời */}
      <path d="M330 402 V368" stroke="#66727c" strokeWidth="6" strokeLinecap="round" />
      <rect x="311" y="316" width="38" height="54" rx="6" fill="#f7efda" stroke="#66727c" strokeWidth="2.6" />
      <path d="M330 326 q9 12 9 18 a9 9 0 1 1 -18 0 q0 -6 9 -18 Z" fill="#7d9db0" stroke="#556270" strokeWidth="2" />
      <path d="M340 352 h6 M340 360 h6 M314 352 h6 M314 360 h6" stroke="#66727c" strokeWidth="2.6" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-center" style={rot(lerp(-26, 26, t))}>
        <path d="M330 364 L342 350" stroke="#37434d" strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <circle cx="330" cy="364" r="3.4" fill="#37434d" />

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
      <Sampan x={126} y={274} s={0.82} t={t} load />
      <path d="M96 300 V322 M184 298 V318" stroke="#6d5640" strokeWidth="5" strokeLinecap="round" />

      {/* lan can trên nóc cống bê tông (trên tay quay hiện có) */}
      <path d="M198 222 H266 M202 222 v-16 M224 222 v-16 M246 222 v-16 M264 222 v-16 M198 206 H266"
        fill="none" stroke="#66727c" strokeWidth="4" strokeLinecap="round" />
      {/* thang sắt mảnh áp hông phải thân cống, không che tâm cống */}
      <path d="M272 254 V334 M284 254 V334 M272 268 h12 M272 284 h12 M272 300 h12 M272 316 h12"
        fill="none" stroke="#66727c" strokeWidth="3.6" strokeLinecap="round" />

      {/* bờ bao ruộng tiền cảnh + khóm lúa VÀNG cháy mép do mặn (không xanh tốt) */}
      <path d="M306 430 H578 M696 430 H796" stroke="#8a6a48" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M430 450 L486 398 M700 450 L726 402" stroke="#a58e74" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M340 428 q-8 -24 -18 -34 M340 428 q-2 -26 -4 -40 M340 428 q8 -24 18 -32
               M392 428 q-8 -24 -18 -34 M392 428 q-2 -26 -4 -40 M392 428 q8 -24 18 -32
               M528 428 q-8 -24 -18 -34 M528 428 q-2 -26 -4 -40 M528 428 q8 -24 18 -32"
        fill="none" stroke="#c9a84c" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M322 394 l-8 -6 M336 388 l-2 -10 M358 396 l8 -6 M374 394 l-8 -6 M388 388 l-2 -10 M410 396 l8 -6
               M510 394 l-8 -6 M524 388 l-2 -10 M546 396 l8 -6"
        fill="none" stroke="#8a5a2b" strokeWidth="4.6" strokeLinecap="round" />
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 5, t))}>
        <path d="M742 428 q-8 -24 -18 -34 M742 428 q-2 -26 -4 -40 M742 428 q8 -24 18 -32"
          fill="none" stroke="#b98a3e" strokeWidth="5.4" strokeLinecap="round" />
      </g>

      {/* bể trữ nước ngọt trên chân đế + chum nhỏ cạnh nhà phải */}
      <path d="M726 412 l6 -26 M772 412 l-6 -26 M724 400 H774" stroke="#66727c" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      <rect x="716" y="344" width="66" height="44" rx="9" fill="#b8c4cc" stroke="#7d8a96" strokeWidth="2.6" />
      <ellipse cx="749" cy="344" rx="33" ry="8" fill="#cfd9de" stroke="#7d8a96" strokeWidth="2.2" />
      <path d="M716 366 h66" stroke="#93a5ae" strokeWidth="4" />
      <path d="M782 386 h14 l4 24 q-11 7 -22 0 Z" fill="#b0764a" stroke="#8a5a36" strokeWidth="2.2" />

      {/* NHAN MAN + CHU GIAI ve LOP TREN CUNG cua canh (truoc day nhan o
          SceneStage bi lop phu dat trung tinh o tren che mat): nuoc man
          khong mau, nhin mat khong biet — phai do moi biet, cot do la
          mo phong hoc tap khong phai nguong do ngoai doi.
          0.3.9 muc 3: banner cu 648x42 + chu dai che day canh va tran
          chu tren mobile -> thu con 470x36, rut chu, textLength khoa
          chu trong khung du font he thong render rong hon du kien. */}
      <g fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="20" fill="#1e3a4c" textAnchor="middle">
        <rect x="165" y="406" width="470" height="36" rx="18" fill="#ffffff" opacity="0.95" stroke="#64748b" strokeWidth="1.8" />
        <text x="400" y="430" textLength="430" lengthAdjust="spacingAndGlyphs">Mặn không màu — phải đo mới biết (mô phỏng)</text>
      </g>
    </g>
  );
}

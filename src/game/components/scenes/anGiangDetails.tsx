import type { CSSProperties } from 'react';

/**
 * Lớp chi tiết giữa cảnh An Giang (GreenMap 0.3.6) — vector thuần, deterministic.
 * An Giang sau hợp nhất: ven biển Kiên Giang cũ (rừng ngập mặn) + núi Sam/đồng
 * bằng sông Hậu. t 0.34..1 (sàn hậu quả tốt). Vật lớn đặt cách tâm hotspot
 * ≥55px (viewBox 800×450), không che nhân vật, không người chỗ nguy hiểm,
 * không màu phán xét. ≤60 phần tử/cảnh. Riêng cảnh ven biển có nhãn chữ hai bối cảnh (P0 0.3.7).
 */
const clampT = (t: number): number =>
  Number.isNaN(t) ? 0.45 : Math.min(1, Math.max(0.34, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tr = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });
const rot = (deg: number): CSSProperties => ({ transform: `rotate(${deg}deg)` });

/* Đước/mắm: thân + rễ chùm chống + tán tròn, nghiêng nhẹ theo t. */
function Mangrove({ x, y, s = 1, t, leaf = '#2f7d5b' }:
  { x: number; y: number; s?: number; t: number; leaf?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 5, t))}>
        <path d="M0 -46 L-24 4 M0 -46 L-8 6 M0 -46 L10 6 M0 -46 L26 2 M0 -46 V-84"
          stroke="#5d4037" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="-22" cy="-92" r="22" fill={leaf} />
        <circle cx="20" cy="-98" r="24" fill={leaf} opacity="0.92" />
        <circle cx="0" cy="-114" r="25" fill={leaf} />
      </g>
    </g>
  );
}

/* Bụi lúa: lá cong, bông trĩu; vàng khô + rũ theo t khi yellow. */
function RiceTuft({ x, y, s = 1, t, yellow = false }:
  { x: number; y: number; s?: number; t: number; yellow?: boolean }) {
  const leaf = yellow ? (t > 0.62 ? '#d9a441' : '#b5a44e') : '#5d9c59';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(yellow ? lerp(0, 9, t) : lerp(0, 4, t))}>
        <path d="M0 0 Q-16 -34 -26 -46 M0 0 Q-5 -42 -7 -58 M0 0 Q7 -40 17 -52 M0 0 Q17 -28 29 -34"
          fill="none" stroke={leaf} strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="-7" cy="-60" rx="6" ry="12" fill="#e7c65a" transform="rotate(-14 -7 -60)" />
      </g>
    </g>
  );
}

/* Vết nứt nhỏ hiện dần theo t (sân/đường/đất khô). */
function SmallCrack({ d, t, w = 3 }: { d: string; t: number; w?: number }) {
  return (
    <path className="gm-scene-anim" d={d} fill="none" stroke="#5d4037" strokeWidth={w}
      strokeLinecap="round" opacity={lerp(0.15, 0.95, t)} />
  );
}

/* ================= CoastalErosion — Lá chắn rừng ngập mặn (ven biển) =================
   Hotspot px: 336/369, 520/396 (song tren bai boi phia bien), 560/252, 704/261, 304/270, 152/270. Người ~252/270.
   Biển phải, đất trái: chòi canh + vuông tôm phía trong đê (trái), đê đất tiền
   cảnh dưới, thuyền đậu bãi bùn, đước xa/gần + cọc tre chắn sóng phía biển. */
export function CoastalDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* ===== NUA TRAI ven song/kenh: ban ven bo, hang rao san nha trong de, luc binh ===== */}
      {/* hang rao san nha phia trong de bien (duoi nha 152,270) */}
      <g stroke="#8b7355" strokeLinecap="round">
        <path d="M104 316 V296 M126 316 V296 M148 316 V298" strokeWidth="5" />
        <path d="M100 302 H152 M100 312 H152" strokeWidth="3.6" fill="none" />
      </g>
      {/* ===== NUA PHAI ven bien: choi canh tren de, rung ngap man quanh khoang trong,
             bai boi + coc tre chan song + mam non ===== */}
      <g transform="translate(366 264) scale(0.7)">
        <path d="M-18 0 V-30 M18 0 V-30" stroke="#6d5640" strokeWidth="6" strokeLinecap="round" />
        <rect x="-27" y="-60" width="54" height="32" rx="3" fill="#e7d8b8" stroke="#8b7355" strokeWidth="2.4" />
        <path d="M-34 -58 L0 -82 L34 -58 Z" fill="#0f766e" />
        <rect x="-8" y="-52" width="16" height="24" rx="2" fill="#475569" />
      </g>
      {/* hang duoc/mam hai ben khoang trong (tam 560,252 trong, khong che tam) */}
      <Mangrove x={486} y={358} s={0.82} t={t} leaf="#359268" />
      <Mangrove x={634} y={358} s={0.82} t={t} />
      {/* bai boi bun tien canh phai + mam non + coc tre chan song */}
      <path d="M472 450 Q496 380 580 382 Q700 388 800 412 V450 Z" fill="#a58e74" opacity="0.88" />
      <ellipse cx="600" cy="436" rx="54" ry="9" fill="#8b7355" opacity="0.5" />
      <Mangrove x={736} y={444} s={0.4} t={t} leaf="#4f9d74" />
      <Mangrove x={540} y={446} s={0.34} t={t} leaf="#4f9d74" />
      <g stroke="#a98a5f" strokeWidth="5.4" strokeLinecap="round">
        <path d="M584 424 V392 M610 428 V396 M636 426 V394" />
        <path d="M596 440 V414 M622 442 V416" />
      </g>
      <path d="M580 404 Q610 398 640 406" fill="none" stroke="#8b7355" strokeWidth="3.6" strokeLinecap="round" />
      {/* bot song cham bai boi/chan de phia bien, dam dan theo t */}
      <path className="gm-scene-anim" d="M486 404 Q540 390 600 402" fill="none" stroke="#f0f9ff"
        strokeWidth="5.4" strokeLinecap="round" opacity={lerp(0.35, 0.95, t)} />
      {/* ===== KHUNG INSET VEN SONG/KENH (so sanh): mat cat bo song chua
          ham-ech 336,369; khung tach ro khoi canh ven bien chinh ===== */}
      <g>
        {/* inset phong to (96,306,302x144) o goc trai-duoi trong, chu nhan lon
            doc duoc tren mobile; tam ham-ech 336,369 van trong khung */}
        <rect x="96" y="306" width="302" height="144" rx="10" fill="#e6edf2" />
        <path d="M96 450 V352 Q220 338 336 350 L398 364 V450 Z" fill="#b49a7e" />
        <path d="M96 352 Q220 338 336 350 L398 364 L398 378 Q260 356 96 368 Z" fill="#7fae7a" />
        {/* ham ech khoet chan bo quanh tam 336,369 + re lo */}
        <path className="gm-scene-anim" d="M398 358 Q344 348 324 370 Q338 398 398 402 Z"
          fill="#6d4c36" opacity={lerp(0.5, 0.92, t)} />
        <path d="M282 350 q-2 18 -9 30 M314 348 q0 17 -6 28 M352 352 q2 15 -2 26"
          fill="none" stroke="#5d4037" strokeWidth="3.6" strokeLinecap="round" opacity="0.85" />
        <path className="gm-scene-anim" d="M340 348 l9 17 l-8 14" fill="none" stroke="#3e2723"
          strokeWidth="3.6" strokeLinecap="round" opacity={lerp(0.3, 1, t)} />
        {/* dong chay song o chan bo trong inset + luc binh */}
        <path d="M96 450 V408 Q220 396 398 406 V450 Z" fill="#6489a6" />
        <g className="gm-scene-flow" fill="none" stroke="#dbeafe" strokeWidth="4.4" strokeLinecap="round" opacity="0.85">
          <path d="M120 428 q34 -8 68 0 M252 438 q32 -7 64 0" />
        </g>
        <g fill="#5d9c59">
          <ellipse cx="176" cy="418" rx="28" ry="8" opacity="0.9" />
          <circle cx="168" cy="409" r="5" fill="#c4b5fd" />
        </g>
        <rect x="96" y="306" width="302" height="144" rx="10" fill="none" stroke="#f8fafc" strokeWidth="7" />
        <rect x="96" y="306" width="302" height="144" rx="10" fill="none" stroke="#64748b" strokeWidth="2.4" />
      </g>
      {/* ===== NHAN BOI CANH (lop tren cung cua canh, duoi hotspot) ===== */}
      <g fontFamily="system-ui, sans-serif" fontWeight="700" fill="#1e3a4c" textAnchor="middle">
        <rect x="438" y="92" width="318" height="40" rx="20" fill="#ffffff" opacity="0.94" stroke="#64748b" strokeWidth="1.8" />
        <text x="597" y="120" fontSize="22">Ven biển (Kiên Giang cũ)</text>
        <rect x="104" y="316" width="152" height="66" rx="14" fill="#ffffff" opacity="0.94" stroke="#64748b" strokeWidth="1.6" />
        <text x="180" y="343" fontSize="20">Ven sông/kênh</text>
        <text x="180" y="370" fontSize="19">(so sánh)</text>
      </g>
    </g>
  );
}

/* ================= Subsidence — Mặt đất đang hạ =================
   Hotspot px: 280/239, 360/293, 144/243, 64/342, 704/90, 208/324. Người ~140/298.
   Cột mốc/nhà chính đã có: thêm xoài trái, sân gạch + hàng rào, chái mái tôn
   cột bê tông phải, giếng khoan + ống, đường bê tông tiền cảnh, nứt theo t. */
export function SubsidenceDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  const sink = lerp(0, 52, t); // cung muc lun voi khoi mat dat/nha/de o SceneStage
  return (
    <g aria-hidden="true" className="gm-scene-anim" style={tr(0, sink)}>
      {/* cong that tai tam cua-ket 144,243: tru cong + canh cong xeo do nen
          lech, neo xuong mat dat 304, lun cung khoi nen (details da lun) */}
      <g>
        <path d="M124 304 V232 M164 304 V232" stroke="#6d5640" strokeWidth="8" strokeLinecap="round" />
        <circle cx="124" cy="228" r="6.4" fill="#8b7355" /><circle cx="164" cy="228" r="6.4" fill="#8b7355" />
        <g transform="rotate(4 126 242)">
          <rect x="126" y="240" width="36" height="58" rx="3" fill="none" stroke="#0f766e" strokeWidth="4.6" />
          <path d="M126 259 h36 M126 279 h36 M138 240 v58 M150 240 v58" stroke="#0f766e" strokeWidth="3.2" />
        </g>
        <path d="M164 254 H196 M164 284 H196" stroke="#8b7355" strokeWidth="5" strokeLinecap="round" />
        <path d="M96 304 H196" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* san gach tren mat dat truoc nha (tam ~160/345), nut theo t, lun cung nen */}
      <path d="M14 356 L64 318 H268 L308 356 L268 384 H48 Z" fill="#c08a6a" />
      <path d="M40 342 H286 M62 366 H282 M110 320 L96 382 M176 320 L176 384 M238 320 L254 382"
        stroke="#9a6b52" strokeWidth="3.4" fill="none" opacity="0.75" />
      <SmallCrack t={t} d="M96 368 l24 -10 l18 8 l26 -6" />
      <SmallCrack t={t} w={2.6} d="M196 352 l20 8 l16 -4" />
      {/* hang rao sau san, tren mat dat (tam ~392/318) */}
      <g stroke="#8b7355" strokeLinecap="round">
        <path d="M336 336 V302 M372 336 V302 M408 336 V302 M444 336 V304" strokeWidth="6" />
        <path d="M330 310 H452 M330 326 H452" strokeWidth="4.4" fill="none" />
      </g>
      {/* chai nha mai ton cot be tong tren nen dat tien canh phai (tam ~550/306) */}
      <g transform="translate(550 352)">
        <rect x="-52" y="-64" width="11" height="64" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
        <rect x="41" y="-64" width="11" height="64" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
        <rect x="-44" y="-62" width="88" height="46" rx="3" fill="#f1e6d2" stroke="#b49a7e" strokeWidth="2.4" />
        <path d="M-62 -60 L0 -92 L62 -60 Z" fill="#94a3b8" />
        <path d="M-40 -72 L-14 -86 M-8 -76 L16 -88 M22 -70 L42 -80" stroke="#64748b" strokeWidth="3.4" strokeLinecap="round" />
        <rect x="-11" y="-46" width="22" height="30" rx="2" fill="#475569" />
        <rect x="-36" y="-52" width="16" height="16" rx="2" fill="#93c5fd" stroke="#64748b" strokeWidth="1.6" />
      </g>
      {/* gieng khoan nho + ong dan tren mat dat (tam ~472/330) */}
      <g transform="translate(472 352)">
        <rect x="-8" y="-34" width="16" height="34" rx="3" fill="#94a3b8" stroke="#64748b" strokeWidth="2" />
        <rect x="-16" y="-46" width="32" height="14" rx="5" fill="#b44c00" />
        <path d="M-8 -18 Q-52 -8 -84 4" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* duong be tong nong thon tien canh, lun cung nen (tam ~306/424) */}
      <path d="M0 450 L0 402 Q220 384 430 394 Q540 400 612 412 L612 450 Z" fill="#b6c2cf" />
      <path d="M16 416 Q220 398 430 406" fill="none" stroke="#f8fafc" strokeWidth="5" strokeDasharray="26 18" strokeLinecap="round" />
      <SmallCrack t={t} d="M368 430 l26 -8 l20 6 l24 -4" />
      <SmallCrack t={t} w={2.6} d="M120 432 l22 -6 l18 5" />
    </g>
  );
}

/* ================= DroughtSalinity — Chum nước mùa khô =================
   Hotspot px: 408/396, 144/306, 688/378, 160/234, 528/351, 720/234. Người ~516/342.
   Chum/nhà chính đã có: thêm thốt nốt xa hai lớp, nhà sàn mái tôn xa trái,
   lúa vàng khô tiền cảnh, xe chở nước sân khô, gáo dừa + xô cạnh chum,
   kênh cạn trơ đáy dưới phải, nứt đất theo t. */
export function DroughtDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  // Mot tieu vung nhat quan: cua song Kien Giang cu (ao tom, cong, kenh can,
  // vet muoi lo, dua nuoc/dua ven kenh). Khong thot not Bay Nui (Tri Ton/Tinh Bien).
  return (
    <g aria-hidden="true">
      {/* dua nuoc ven kenh trai: bui la dai xoe sat mat dat */}
      <g transform="translate(52 324)" fill="none" stroke="#4f7d4a" strokeWidth="6" strokeLinecap="round">
        <path d="M0 0 Q-34 -44 -52 -52 M0 0 Q-22 -62 -34 -84 M0 0 Q-4 -70 -10 -98 M0 0 Q16 -64 30 -86 M0 0 Q34 -42 50 -50" />
      </g>
      {/* dua ven kenh giua: than cong, tan la ru, trai dua (khong phai thot not) */}
      <g transform="translate(452 332)">
        <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 3, t))}>
          <path d="M0 0 Q-14 -66 -6 -124" fill="none" stroke="#6d5640" strokeWidth="9" strokeLinecap="round" />
          <path d="M-6 -124 Q-48 -142 -64 -120 M-6 -124 Q-38 -156 -58 -150 M-6 -124 Q-10 -162 -28 -168 M-6 -124 Q16 -158 34 -160 M-6 -124 Q40 -146 56 -130"
            fill="none" stroke="#4f7d4a" strokeWidth="6.4" strokeLinecap="round" />
          <circle cx="-14" cy="-114" r="7" fill="#6d8a5f" />
          <circle cx="2" cy="-112" r="7" fill="#7fae7a" />
        </g>
      </g>
      {/* nha san mai ton xa trai tren bo ruong (tam ~252/262) */}
      <g transform="translate(252 314)">
        <path d="M-36 0 V-30 M36 0 V-30 M0 0 V-30" stroke="#6d5640" strokeWidth="6" strokeLinecap="round" />
        <rect x="-48" y="-80" width="96" height="52" rx="4" fill="#f8f3e6" stroke="#b49a7e" strokeWidth="2.4" />
        <path d="M-58 -78 L0 -112 L58 -78 Z" fill="#b45309" />
        <path d="M-36 -92 L-12 -104 M-4 -96 L18 -106" stroke="#92400e" strokeWidth="3.4" strokeLinecap="round" />
        <rect x="-11" y="-62" width="22" height="34" rx="3" fill="#475569" />
        <path d="M-40 -70 h17 v17 h-17 Z M24 -70 h17 v17 h-17 Z" fill="#fde9c8" stroke="#b49a7e" strokeWidth="1.6" />
      </g>
      {/* ao tom vuong bo bao trai-gua: nuoc lo thap dan, quat nuoc dung yen mua kho */}
      <ellipse cx="150" cy="394" rx="94" ry="21" fill="#7fb0cc" opacity="0.9" />
      <ellipse className="gm-scene-anim" cx="150" cy="392" rx={lerp(78, 44, t)} ry="15" fill="#a8c8dc" opacity={lerp(0.95, 0.55, t)} />
      <path d="M58 402 Q150 424 242 402" fill="none" stroke="#6d5640" strokeWidth="7" strokeLinecap="round" />
      <g transform="translate(96 388)">
        <path d="M-22 8 L22 8 M-14 8 V-12 M14 8 V-12" stroke="#475569" strokeWidth="4.4" strokeLinecap="round" fill="none" />
        <path d="M-18 -12 h36 M-18 -4 h36" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      </g>
      {/* vet muoi lo trang mong tren bo ao/kenh can (muoi ket tinh, khong mau day man) */}
      <g fill="#f4f1e6" opacity={lerp(0.35, 0.9, t)}>
        <ellipse cx="216" cy="406" rx="24" ry="5" />
        <ellipse cx="84" cy="410" rx="18" ry="4.4" />
        <ellipse cx="676" cy="424" rx="28" ry="5" />
      </g>
      {/* dong lua vang kho tien canh trai + phai (tam ~84/420, ~756/424) */}
      <RiceTuft x={44} y={442} s={0.95} t={t} yellow />
      <RiceTuft x={92} y={448} s={1.05} t={t} yellow />
      <RiceTuft x={140} y={440} s={0.85} t={t} yellow />
      <RiceTuft x={738} y={446} s={0.95} t={t} yellow />
      <path d="M8 428 Q180 412 330 424" fill="none" stroke="#a58e74" strokeWidth="9" strokeLinecap="round" />
      {/* dai bo/duong dat kho tien canh phia phai ao tom: mat bo sang mau dat
          kho, mep tren ~406-420, che phan vung sot kenh can duoi xe */}
      <path d="M172 450 Q204 422 254 412 Q292 406 330 412 L340 420 L340 450 Z" fill="#e2d3ae" />
      <path d="M186 438 Q216 420 254 412 Q292 406 330 412" fill="none" stroke="#b49a7e"
        strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="292" cy="437" rx="54" ry="6" fill="#8b7355" opacity="0.3" />
      {/* xe cho nuoc nho TREN bo kho phai ao, ngoai ao tom (ao cx150 rx94,
          mep phai 244; bon xe x250-334, banh 268/318 tren dai bo kho tren,
          voi huong ve phia chum): khong dung trong ao/kenh */}
      <g transform="translate(292 428) scale(0.8)">
        <rect x="-52" y="-58" width="104" height="42" rx="20" fill="#7fb0cc" stroke="#5e8fb0" strokeWidth="3" />
        <path d="M-52 -38 H52" stroke="#5e8fb0" strokeWidth="4" opacity="0.7" />
        <ellipse cx="0" cy="-58" rx="17" ry="6" fill="#5e8fb0" />
        <path d="M52 -30 L82 -14 M-52 -24 L-76 -10" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
        <circle cx="-30" cy="-6" r="15" fill="#334155" />
        <circle cx="32" cy="-6" r="15" fill="#334155" />
        <path className="gm-scene-anim" d="M78 -12 q12 14 6 30" fill="none" stroke="#334155"
          strokeWidth="5" strokeLinecap="round" opacity={lerp(0.45, 1, t)} />
      </g>
      {/* gao dua treo mieng chum trai (tam ~338/330) + xo duoi chan chum phai */}
      <g transform="translate(338 336)">
        <path d="M6 -22 L-8 6" stroke="#8b7355" strokeWidth="5" strokeLinecap="round" />
        <path d="M-24 4 A17 15 0 0 0 10 4 Z" fill="#6d5640" />
      </g>
      <g transform="translate(480 424)">
        <path d="M-20 -22 H20 L15 16 H-15 Z" fill="#94a3b8" stroke="#64748b" strokeWidth="2.4" />
        <path d="M-20 -22 Q0 -40 20 -22" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        <ellipse className="gm-scene-anim" cx="0" cy="-20" rx={lerp(16, 9, t)} ry="4.4" fill="#7fb0cc"
          opacity={lerp(0.95, 0.4, t)} />
      </g>
      {/* cong nho dau kenh phai: khung be tong + cua cong khép giu nuoc ngot */}
      <g transform="translate(612 396)">
        <rect x="-26" y="-64" width="52" height="64" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.6" />
        <rect className="gm-scene-anim" x="-17" y={lerp(-34, -8, t)} width="34" height="42" rx="3" fill="#475569" />
        <circle cx="0" cy="-76" r="11" fill="none" stroke="#334155" strokeWidth="4.4" />
        <path d="M-11 -76 h22 M0 -87 v22" stroke="#334155" strokeWidth="3.6" />
      </g>
      {/* kenh can tro day duoi phai: long kenh nut, vung sot nho dan (tam ~624/434) */}
      <path d="M536 450 Q560 420 640 416 Q712 414 724 434 L724 450 Z" fill="#a58e74" />
      <path d="M552 438 Q630 426 708 436" fill="none" stroke="#8b7355" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      <ellipse className="gm-scene-anim" cx="628" cy="436" rx={lerp(44, 13, t)} ry="6" fill="#7fb0cc"
        opacity={lerp(0.9, 0.3, t)} />
      <SmallCrack t={t} w={2.6} d="M566 428 l22 6 l-12 8 M668 424 l20 7 l-11 8" />
    </g>
  );
}

/* ================= TideRainFlood — Hai nguồn nước gặp nhau =================
   Hotspot px: 272/252, 400/356, 352/288, 736/261, 672/333, 544/279. Người ~640/312.
   Sông Hậu trái, đê/cống giữa, đồng phải: bờ xa + ghe lớn, bần ven sông hai
   lớp, đá chân đê hai sườn, cọc nhà sàn cao + thang, lúa mùa nước nổi
   tiền cảnh, núi Sam mờ xa phía trong phải (không khẳng định địa điểm). */
export function TideRainDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* núi Sam mờ xa phía trong, sau nhà sàn (tâm ~728/192) */}
      <path d="M676 232 L742 122 Q758 104 772 126 L800 172 V232 Z" fill="#93aabd" opacity="0.42" />
      <path d="M722 190 L752 134 L780 190" fill="none" stroke="#7d94a8" strokeWidth="4" opacity="0.4" strokeLinecap="round" />
      {/* bờ xa sông Hậu: dải cây mờ mép trái trên (tâm ~128/198) */}
      <path d="M0 210 Q70 188 150 198 Q224 206 282 196 L282 216 H0 Z" fill="#7fae7a" opacity="0.65" />
      {/* ghe lớn chở hàng xa trên sông, nhấp nhô theo triều (tâm ~122/232) */}
      <g className="gm-scene-anim" style={tr(0, lerp(8, -12, t))}>
        <g transform="translate(122 246)">
          <path d="M-76 -12 L76 -12 L56 12 Q0 24 -56 12 Z" fill="#6d5640" stroke="#5d4037" strokeWidth="2.6" />
          <path d="M-76 -12 H76" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <rect x="-52" y="-38" width="58" height="26" rx="4" fill="#e7c65a" stroke="#b49a2e" strokeWidth="2" />
          <rect x="16" y="-44" width="36" height="32" rx="4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <path d="M12 -44 L34 -60 L56 -44 Z" fill="#0f766e" />
          <path d="M-64 -12 V-40" stroke="#5d4037" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      {/* cây bần ven sông tiền cảnh trái: rễ thở + tán (tâm ~44/352) */}
      <g transform="translate(44 442)">
        <path d="M0 -58 L-22 2 M0 -58 L-6 4 M0 -58 L12 4 M0 -58 L28 -2 M0 -58 V-104"
          stroke="#5d4037" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="-26" cy="-112" r="27" fill="#3d7d5b" />
        <circle cx="24" cy="-118" r="29" fill="#359268" />
        <circle cx="0" cy="-140" r="30" fill="#3d7d5b" />
        <path d="M-40 8 v-20 M-18 10 v-24 M34 8 v-18" stroke="#6d5640" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* bần nhỏ chân đê phía sông (tâm ~250/368) */}
      <g transform="translate(250 432)">
        <path d="M0 -40 L-16 2 M0 -40 L14 2 M0 -40 V-74" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="-18" cy="-82" r="20" fill="#359268" />
        <circle cx="16" cy="-88" r="21" fill="#3d7d5b" />
        <circle cx="0" cy="-104" r="22" fill="#359268" />
      </g>
      {/* mảng lục bình trôi, dịch nhẹ theo t */}
      <g className="gm-scene-anim" style={tr(lerp(0, 26, t), lerp(0, -14, t))} fill="#5d9c59">
        <ellipse cx="140" cy="392" rx="34" ry="10" opacity="0.9" />
        <ellipse cx="176" cy="384" rx="22" ry="8" opacity="0.8" />
        <circle cx="132" cy="380" r="6" fill="#c4b5fd" />
      </g>
      {/* bao cat chan bo bao phia dong, duoi tram bom (dong bang khong da hoc) */}
      <g fill="#d9c9a8" stroke="#b49a7e" strokeWidth="2">
        <rect x="498" y="348" width="30" height="15" rx="7" />
        <rect x="524" y="362" width="30" height="15" rx="7" />
        <rect x="504" y="374" width="30" height="15" rx="7" />
      </g>
      {/* cu tram + bao cat chan bo bao phia dong (tam ~330/424) */}
      <g stroke="#6d5640" strokeWidth="5" strokeLinecap="round">
        <path d="M302 442 V414 M324 444 V416 M346 442 V414 M368 444 V418" />
      </g>
      <g fill="#d9c9a8" stroke="#b49a7e" strokeWidth="2">
        <rect x="296" y="428" width="32" height="15" rx="7" />
        <rect x="332" y="432" width="32" height="15" rx="7" />
      </g>
      <path d="M292 402 q6 -18 -4 -28 M316 406 q8 -16 2 -28" fill="none" stroke="#4f7d4a" strokeWidth="5" strokeLinecap="round" />
      {/* cọc nhà sàn cao + thang xuống nước (tâm ~728/380) */}
      <g stroke="#6d5640" strokeLinecap="round">
        <path d="M692 352 V404 M728 352 V408 M764 352 V404" strokeWidth="8" />
        <path d="M668 402 L700 348 M686 402 L714 354" strokeWidth="5" fill="none" />
        <path d="M678 384 h22 M688 368 h20" strokeWidth="4.4" fill="none" />
      </g>
      {/* ruộng lúa mùa nước nổi tiền cảnh phải, mặt nước dâng theo t */}
      <path className="gm-scene-anim" d="M500 450 Q540 414 640 412 Q750 412 800 428 V450 Z"
        fill="#6489a6" opacity={lerp(0.55, 0.94, t)} />
      <RiceTuft x={560} y={448} s={0.95} t={t} />
      <RiceTuft x={624} y={452} s={1.05} t={t} />
      <RiceTuft x={700} y={448} s={0.9} t={t} />
      <RiceTuft x={768} y={452} s={0.95} t={t} />
    </g>
  );
}

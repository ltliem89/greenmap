import type { CSSProperties } from 'react';

/**
 * Lớp chi tiết giữa cảnh An Giang (GreenMap 0.3.6) — vector thuần, deterministic.
 * An Giang sau hợp nhất: ven biển Kiên Giang cũ (rừng ngập mặn) + núi Sam/đồng
 * bằng sông Hậu. t 0.34..1 (sàn hậu quả tốt). Vật lớn đặt cách tâm hotspot
 * ≥55px (viewBox 800×450), không che nhân vật, không người chỗ nguy hiểm,
 * không chữ/số/logo, không màu phán xét. ≤60 phần tử/cảnh.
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

/* Thốt nốt An Giang: thân cao thẳng, tán lá quạt xòe. */
function ThotNot({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(0, 3.5, t))}>
        <path d="M0 0 L-3 -128" stroke="#6d5640" strokeWidth="9" strokeLinecap="round" />
        <path d="M-4 -34 h7 M-4 -66 h7 M-4 -98 h7" stroke="#8b7355" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M-3 -128 Q-44 -152 -62 -132 M-3 -128 Q-34 -166 -52 -158 M-3 -128 Q-8 -170 -24 -176 M-3 -128 Q14 -168 30 -172 M-3 -128 Q38 -158 54 -146 M-3 -128 Q46 -140 60 -122"
          fill="none" stroke="#4f7d4a" strokeWidth="7" strokeLinecap="round" />
        <circle cx="-8" cy="-119" r="8" fill="#6d5640" />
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
   Hotspot px: 336/369, 432/324, 560/252, 704/261, 304/270, 152/270. Người ~252/270.
   Biển phải, đất trái: chòi canh + vuông tôm phía trong đê (trái), đê đất tiền
   cảnh dưới, thuyền đậu bãi bùn, đước xa/gần + cọc tre chắn sóng phía biển. */
export function CoastalDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* hàng đước xa trên mặt biển/bãi bồi (tán tâm ~628/290, ~768/272) */}
      <Mangrove x={628} y={386} s={0.72} t={t} leaf="#359268" />
      <Mangrove x={768} y={372} s={0.62} t={t} leaf="#359268" />
      {/* bãi bồi bùn lộ khi triều rút: mảng bùn nâu xám tiền cảnh phải */}
      <path d="M470 450 Q560 404 680 418 Q770 428 800 414 V450 Z" fill="#a58e74" opacity="0.85" />
      <ellipse cx="586" cy="434" rx="58" ry="10" fill="#8b7355" opacity="0.55" />
      {/* đê biển đất tiền cảnh: sườn cỏ + mặt đê đất nện (tâm ~200/415) */}
      <path d="M0 450 L0 400 Q130 376 252 380 Q348 384 420 412 L448 450 Z" fill="#8b7355" />
      <path d="M0 400 Q130 376 252 380 Q348 384 420 412" fill="none" stroke="#7fae7a" strokeWidth="13" strokeLinecap="round" />
      <path d="M24 428 Q150 406 300 410" fill="none" stroke="#6d5640" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      {/* vuông tôm phía trong đê: mặt nước lợ + bờ bao nhỏ (tâm ~84/352) */}
      <ellipse cx="70" cy="344" rx="58" ry="16" fill="#7fb0cc" opacity="0.9" />
      <ellipse cx="70" cy="341" rx="44" ry="10" fill="#8fc3dd" opacity="0.8" />
      <path d="M14 352 Q70 366 128 352" fill="none" stroke="#6d5640" strokeWidth="6" strokeLinecap="round" />
      {/* chòi canh vuông tôm trên cọc, phía trong đê (tâm ~54/282) */}
      <g transform="translate(54 322)">
        <path d="M-20 0 V-34 M20 0 V-34" stroke="#6d5640" strokeWidth="6" strokeLinecap="round" />
        <rect x="-30" y="-66" width="60" height="34" rx="3" fill="#e7d8b8" stroke="#8b7355" strokeWidth="2.4" />
        <path d="M-38 -64 L0 -90 L38 -64 Z" fill="#0f766e" />
        <rect x="-9" y="-58" width="18" height="26" rx="2" fill="#475569" />
      </g>
      {/* thuyền cá nhỏ đậu trên bãi bùn, không ra khơi (tâm ~128/398) */}
      <g transform="translate(128 404)">
        <g className="gm-scene-anim gm-scene-lean" style={rot(lerp(-2, 3, t))}>
          <path d="M-58 -14 L58 -14 L40 12 Q0 24 -40 12 Z" fill="#b45309" stroke="#92400e" strokeWidth="2.6" />
          <path d="M-58 -14 H58" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <rect x="-16" y="-36" width="34" height="22" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <path d="M24 -14 V-52 M24 -52 L44 -16" stroke="#6d5640" strokeWidth="4.4" strokeLinecap="round" fill="none" />
          <circle cx="-38" cy="-4" r="7" fill="none" stroke="#f8fafc" strokeWidth="4" />
        </g>
      </g>
      {/* cây mắm non trên bãi bồi giữa cảnh (tâm ~386/392) */}
      <Mangrove x={386} y={428} s={0.42} t={t} leaf="#4f9d74" />
      {/* cọc tre chắn sóng hai hàng so le phía biển (tâm nhóm ~600/392) */}
      <g stroke="#a98a5f" strokeWidth="6" strokeLinecap="round">
        <path d="M548 408 V372 M576 412 V376 M604 410 V374 M632 414 V378" />
        <path d="M562 428 V396 M590 432 V400 M618 430 V398" />
      </g>
      <path d="M544 388 Q590 380 636 392" fill="none" stroke="#8b7355" strokeWidth="4" strokeLinecap="round" />
      {/* đước gần tiền cảnh phải: rễ chùm lớn giữ bãi (tâm ~700/392) */}
      <Mangrove x={700} y={446} s={0.95} t={t} />
      {/* vệt bọt sóng chạm bãi, đậm dần theo t */}
      <path className="gm-scene-anim" d="M452 424 Q520 408 592 422" fill="none" stroke="#f0f9ff"
        strokeWidth="6" strokeLinecap="round" opacity={lerp(0.35, 0.95, t)} />
    </g>
  );
}

/* ================= Subsidence — Mặt đất đang hạ =================
   Hotspot px: 280/239, 360/293, 144/243, 64/342, 704/90, 208/324. Người ~140/298.
   Cột mốc/nhà chính đã có: thêm xoài trái, sân gạch + hàng rào, chái mái tôn
   cột bê tông phải, giếng khoan + ống, đường bê tông tiền cảnh, nứt theo t. */
export function SubsidenceDetails({ t: rawT }: { t: number }) {
  const t = clampT(rawT);
  const sink = lerp(0, 16, t); // chái/sân lún nhẹ theo khối đất
  return (
    <g aria-hidden="true">
      {/* cây xoài mép trái, cạnh cột mốc (tán tâm ~26/158) */}
      <g transform="translate(14 302)">
        <path d="M0 0 L-3 -104 M-2 -70 L-22 -96 M-2 -82 L18 -108" stroke="#5d4037" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="-26" cy="-112" r="27" fill="#4f7d4a" />
        <circle cx="16" cy="-122" r="27" fill="#5d8f55" />
        <circle cx="-4" cy="-144" r="31" fill="#4f7d4a" />
        <g fill="#e7c65a">
          <circle cx="-30" cy="-100" r="5" /><circle cx="12" cy="-110" r="5" />
          <circle cx="-4" cy="-130" r="5" /><circle cx="26" cy="-94" r="5" />
        </g>
      </g>
      {/* sân gạch tiền cảnh trái-giữa (tâm ~150/378), lún nhẹ theo t */}
      <g className="gm-scene-anim" style={tr(0, sink * 0.5)}>
        <path d="M14 392 L64 356 H268 L308 392 L268 420 H48 Z" fill="#c08a6a" />
        <path d="M40 378 H286 M62 402 H282 M110 358 L96 418 M176 358 L176 420 M238 358 L254 418"
          stroke="#9a6b52" strokeWidth="3.4" fill="none" opacity="0.75" />
        <SmallCrack t={t} d="M96 404 l24 -10 l18 8 l26 -6" />
        <SmallCrack t={t} w={2.6} d="M196 388 l20 8 l16 -4" />
      </g>
      {/* hàng rào lưới/gỗ sau sân, phải bệ người đứng (tâm ~398/348) */}
      <g stroke="#8b7355" strokeLinecap="round">
        <path d="M330 366 V330 M366 366 V330 M402 366 V330 M438 366 V330 M470 366 V332" strokeWidth="6" />
        <path d="M324 338 H476 M324 356 H476" strokeWidth="4.4" fill="none" />
      </g>
      {/* chái nhà mái tôn cột bê tông tiền cảnh phải, lún theo t (tâm ~550/358) */}
      <g className="gm-scene-anim" style={tr(0, sink)}>
        <g transform="translate(550 404)">
          <rect x="-52" y="-64" width="11" height="64" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
          <rect x="41" y="-64" width="11" height="64" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
          <rect x="-44" y="-62" width="88" height="46" rx="3" fill="#f1e6d2" stroke="#b49a7e" strokeWidth="2.4" />
          <path d="M-62 -60 L0 -92 L62 -60 Z" fill="#94a3b8" />
          <path d="M-40 -72 L-14 -86 M-8 -76 L16 -88 M22 -70 L42 -80" stroke="#64748b" strokeWidth="3.4" strokeLinecap="round" />
          <rect x="-11" y="-46" width="22" height="30" rx="2" fill="#475569" />
          <rect x="-36" y="-52" width="16" height="16" rx="2" fill="#93c5fd" stroke="#64748b" strokeWidth="1.6" />
        </g>
      </g>
      {/* giếng khoan nhỏ + ống dẫn về sân (tâm ~472/392) */}
      <g transform="translate(472 404)">
        <rect x="-8" y="-34" width="16" height="34" rx="3" fill="#94a3b8" stroke="#64748b" strokeWidth="2" />
        <rect x="-16" y="-46" width="32" height="14" rx="5" fill="#b44c00" />
        <path d="M-8 -18 Q-52 -8 -84 4" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* đường bê tông nông thôn tiền cảnh dưới (tâm ~306/428) */}
      <path d="M0 450 L0 424 Q220 404 430 416 Q540 422 612 434 L612 450 Z" fill="#b6c2cf" />
      <path d="M16 436 Q220 418 430 428" fill="none" stroke="#f8fafc" strokeWidth="5" strokeDasharray="26 18" strokeLinecap="round" />
      <SmallCrack t={t} d="M368 442 l26 -8 l20 6 l24 -4" />
      <SmallCrack t={t} w={2.6} d="M120 444 l22 -6 l18 5" />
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
  return (
    <g aria-hidden="true">
      {/* thốt nốt xa trái + thốt nốt giữa (tán tâm ~64/150, ~452/168) */}
      <ThotNot x={64} y={322} s={0.98} t={t} />
      <ThotNot x={452} y={332} s={0.82} t={t} />
      {/* nhà sàn mái tôn xa trái trên bờ ruộng (tâm ~252/262) */}
      <g transform="translate(252 314)">
        <path d="M-36 0 V-30 M36 0 V-30 M0 0 V-30" stroke="#6d5640" strokeWidth="6" strokeLinecap="round" />
        <rect x="-48" y="-80" width="96" height="52" rx="4" fill="#f8f3e6" stroke="#b49a7e" strokeWidth="2.4" />
        <path d="M-58 -78 L0 -112 L58 -78 Z" fill="#b45309" />
        <path d="M-36 -92 L-12 -104 M-4 -96 L18 -106" stroke="#92400e" strokeWidth="3.4" strokeLinecap="round" />
        <rect x="-11" y="-62" width="22" height="34" rx="3" fill="#475569" />
        <path d="M-40 -70 h17 v17 h-17 Z M24 -70 h17 v17 h-17 Z" fill="#fde9c8" stroke="#b49a7e" strokeWidth="1.6" />
      </g>
      {/* đồng lúa vàng khô tiền cảnh trái + phải (tâm ~84/420, ~756/424) */}
      <RiceTuft x={44} y={442} s={0.95} t={t} yellow />
      <RiceTuft x={92} y={448} s={1.05} t={t} yellow />
      <RiceTuft x={140} y={440} s={0.85} t={t} yellow />
      <RiceTuft x={738} y={446} s={0.95} t={t} yellow />
      {/* bờ ruộng nứt khô chạy ngang tiền cảnh */}
      <path d="M8 428 Q180 412 330 424" fill="none" stroke="#a58e74" strokeWidth="9" strokeLinecap="round" />
      {/* xe chở nước nhỏ trên sân khô an toàn trái-giữa (tâm ~244/402) */}
      <g transform="translate(244 428)">
        <rect x="-52" y="-58" width="104" height="42" rx="20" fill="#7fb0cc" stroke="#5e8fb0" strokeWidth="3" />
        <path d="M-52 -38 H52" stroke="#5e8fb0" strokeWidth="4" opacity="0.7" />
        <ellipse cx="0" cy="-58" rx="17" ry="6" fill="#5e8fb0" />
        <path d="M52 -30 L82 -14 M-52 -24 L-76 -10" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
        <circle cx="-30" cy="-6" r="15" fill="#334155" />
        <circle cx="32" cy="-6" r="15" fill="#334155" />
        <path className="gm-scene-anim" d="M78 -12 q12 14 6 30" fill="none" stroke="#334155"
          strokeWidth="5" strokeLinecap="round" opacity={lerp(0.45, 1, t)} />
      </g>
      {/* gáo dừa treo miệng chum trái (tâm ~338/330) + xô dưới chân chum phải */}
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
      {/* kênh cạn trơ đáy dưới phải: lòng kênh nứt, vũng sót nhỏ dần (tâm ~624/434) */}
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
      {/* đá hộc sườn đê phía đồng, dưới trạm bơm (tâm ~521/368) */}
      <g fill="#94a3b8">
        <circle cx="512" cy="356" r="11" /><circle cx="534" cy="368" r="12" />
        <circle cx="518" cy="380" r="10" />
      </g>
      {/* đá hộc chân đê phía đồng + cỏ bờ bao (tâm ~330/424) */}
      <g fill="#94a3b8">
        <circle cx="306" cy="430" r="13" /><circle cx="332" cy="420" r="15" />
        <circle cx="360" cy="432" r="12" />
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

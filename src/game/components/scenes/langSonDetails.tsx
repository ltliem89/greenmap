import type { CSSProperties, ReactNode } from 'react';

/**
 * Chi tiết đời thật Lạng Sơn cho 3 cảnh GreenMap 0.3.6 (lớp giữa:
 * chèn sau nền, trước nhân vật/hotspot). Vector thuần, viewBox 800×450.
 * - t: intensity 0.34..1 (sàn hậu quả tốt không xóa hiện tượng).
 * - Không chữ/số/logo, không nhân vật mới, không màu phán xét an toàn.
 * - Chi tiết lớn cách tâm hotspot ≥55px, không che nhóm nhân vật:
 *   MountainFlood hotspot px (144,95)(304,329)(440,387)(560,306)(176,234)(160,378), người ~(716,294)
 *   Landslide     hotspot px (304,140)(400,239)(576,392)(464,414)(704,95)(736,351),  người ~(738,384)
 *   Frost         hotspot px (192,347)(392,414)(96,392)(112,261)(544,405)(656,216),  người ~(498,400)
 * - Deterministic, mỗi cảnh ≤60 phần tử SVG; biến đổi theo t dùng gm-scene-anim.
 */
const clampT = (t: number): number => (Number.isNaN(t) ? 0.45 : Math.min(1, Math.max(0, t)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tr = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });

/** Cây hồi/quế: tán tháp nhọn nhiều tầng, thân thẳng — cây đặc sản vùng núi Lạng Sơn. */
function ConicalTree({ x, y, s = 1, leaf = '#4a6b52' }: { x: number; y: number; s?: number; leaf?: string }): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V-34" stroke="#5d4037" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M0 -104 L13 -76 L6 -76 L19 -50 L10 -50 L23 -24 L-23 -24 L-10 -50 L-19 -50 L-6 -76 L-13 -76 Z"
        fill={leaf}
      />
    </g>
  );
}

/**
 * Nhà trình tường đất, mái ngói âm dương (hai mái cong, gờ nóc, vệt ngói dọc).
 * frost: độ phủ băng trắng trên mái 0..1 (cảnh Frost), mặc định không phủ.
 */
function RammedEarthHouse(
  { x, y, s = 1, frost = 0 }: { x: number; y: number; s?: number; frost?: number },
): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-36" y="-46" width="72" height="46" fill="#c8a87e" stroke="#9a7b55" strokeWidth="2" />
      <path d="M-36 -34 h72 M-36 -22 h72 M-36 -11 h72" stroke="#a98a5f" strokeWidth="2.4" opacity="0.8" />
      <rect x="-8" y="-30" width="16" height="30" fill="#4e3a28" />
      <rect x="-28" y="-38" width="13" height="13" fill="#6d5640" />
      <rect x="16" y="-38" width="13" height="13" fill="#6d5640" />
      <path d="M-48 -44 Q-24 -72 0 -74 Q24 -72 48 -44 Q24 -54 0 -54 Q-24 -54 -48 -44 Z" fill="#7a5c48" />
      <path
        d="M-34 -52 q6 -9 12 -13 M-14 -58 q3 -8 8 -12 M8 -58 q5 -6 10 -9 M26 -54 q6 -5 11 -6"
        fill="none" stroke="#5d4634" strokeWidth="2.4" strokeLinecap="round"
      />
      {frost > 0 && (
        <path
          className="gm-scene-anim"
          d="M-48 -44 Q-24 -72 0 -74 Q24 -72 48 -44 Q24 -54 0 -54 Q-24 -54 -48 -44 Z"
          fill="#ffffff" opacity={frost}
        />
      )}
    </g>
  );
}

/* ================= MountainFlood — đường về trước nước dâng =================
   Núi đá vôi tai mèo xa, ruộng bậc thang sườn đồi, nhà trình tường,
   cây hồi/quế, cột điện bê tông ven đường đèo, biển tam giác không chữ,
   vệt đất đỏ vàng, rào tre. */
export function MountainFloodDetails({ t: rawT }: { t: number }): ReactNode {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* núi đá vôi tai mèo phía xa (giữa-trên, sau nhà sàn sẵn có) */}
      <path
        d="M348 218 L388 150 L404 178 L438 92 L466 158 L488 118 L522 84 L548 150 L572 128 L596 218 Z"
        fill="#8fa3a0" opacity="0.55"
      />
      <path
        d="M438 92 L452 160 L438 218 M522 84 L512 152 L528 218 M388 150 L402 218"
        fill="none" stroke="#71837f" strokeWidth="3" opacity="0.5"
      />
      {/* dải sương mưa quấn chân núi đá vôi, dày dần theo t */}
      <ellipse
        className="gm-scene-anim" cx="478" cy="196" rx="118" ry="17"
        fill="#eef2f5" opacity={lerp(0.18, 0.52, t)}
      />
      {/* ruộng bậc thang nhỏ sườn đồi trái */}
      <path d="M0 272 Q52 260 104 272 L104 288 Q52 276 0 288 Z" fill="#93a97e" />
      <path d="M0 300 Q46 289 96 300 L96 316 Q46 305 0 316 Z" fill="#a8b88a" />
      <path d="M0 328 Q42 318 88 328 L88 344 Q42 334 0 344 Z" fill="#8ba176" />
      <path
        className="gm-scene-anim"
        d="M4 276 Q52 265 100 276 M4 304 Q46 294 92 304 M4 332 Q42 323 84 332"
        fill="none" stroke="#cfe0e8" strokeWidth="3" opacity={lerp(0.25, 0.85, t)}
      />
      {/* vệt đất đỏ vàng lộ trên taluy đồi trái */}
      <path d="M14 196 Q66 182 118 200 L104 240 Q56 226 8 238 Z" fill="#b06a3f" opacity="0.75" />
      <path
        d="M34 202 q4 16 -2 30 M64 196 q5 18 0 34 M94 202 q4 14 -1 28"
        fill="none" stroke="#8a4f2c" strokeWidth="3.4" strokeLinecap="round" opacity="0.8"
      />
      {/* nhà trình tường trên sườn đồi trái + rào tre quanh sân */}
      <path d="M12 162 L104 162 L114 180 L4 180 Z" fill="#a08b6d" />
      <RammedEarthHouse x={58} y={162} s={0.8} />
      <path
        d="M16 180 v-13 M34 180 v-13 M82 180 v-13 M100 180 v-13 M10 172 h30 M76 172 h30 M10 179 h30 M76 179 h30"
        stroke="#8a7a52" strokeWidth="3.2" strokeLinecap="round"
      />
      {/* cây hồi/quế tán tháp: sườn đồi giữa và ven đường trái */}
      <ConicalTree x={238} y={218} s={0.8} leaf="#52755a" />
      <ConicalTree x={118} y={344} s={0.92} />
      {/* cột điện bê tông ven đường đèo + dây võng thêm khi mưa gió (t) */}
      <g>
        <path d="M216 374 L222 270 L228 374 Z" fill="#b6bcc2" />
        <path d="M200 282 h44 M206 298 h32" stroke="#8d949c" strokeWidth="5" strokeLinecap="round" />
        <path d="M472 374 L478 274 L484 374 Z" fill="#b6bcc2" />
        <path d="M456 286 h44 M462 302 h32" stroke="#8d949c" strokeWidth="5" strokeLinecap="round" />
      </g>
      <path
        className="gm-scene-anim" style={tr(0, lerp(0, 4, t))}
        d="M0 288 Q100 306 202 284 Q330 308 458 288 M242 284 Q350 304 498 288"
        fill="none" stroke="#5b6670" strokeWidth="2.6" opacity="0.85"
      />
      {/* biển báo giao thông tam giác không chữ, pictogram sóng nước */}
      <g transform="translate(56 376)">
        <path d="M0 0 V-36" stroke="#7d858d" strokeWidth="5" strokeLinecap="round" />
        <path d="M0 -72 L24 -36 L-24 -36 Z" fill="#f3e5c3" stroke="#b45309" strokeWidth="5" strokeLinejoin="round" />
        <path
          d="M-11 -48 q5 -5 11 0 t11 0 M-8 -40 q4 -4 8 0 t8 0"
          fill="none" stroke="#6d5640" strokeWidth="3.2" strokeLinecap="round"
        />
      </g>
      {/* vệt đất đỏ vàng ở vai đường cạnh nhà sàn */}
      <path d="M618 372 L662 372 L656 358 L624 358 Z" fill="#b06a3f" opacity="0.7" />
      {/* bọt nước đục dạt mép đường sau cầu tràn, rõ dần theo t */}
      <path
        className="gm-scene-anim"
        d="M502 398 q14 -7 28 0 t28 0 M512 416 q12 -6 24 0 t24 0"
        fill="none" stroke="#e7d8c3" strokeWidth="4.4" strokeLinecap="round" opacity={lerp(0.2, 0.9, t)}
      />
    </g>
  );
}

/* ================= Landslide — thám tử sườn dốc =================
   Mặt cắt đá vôi nứt, lớp đất mặt mỏng trên đá, rãnh thoát nước mặt sườn,
   hàng cây hồi theo đường đồng mức, đá tảng lăn, taluy đường cắt. */
export function LandslideDetails({ t: rawT }: { t: number }): ReactNode {
  const t = clampT(rawT);
  return (
    <g aria-hidden="true">
      {/* mỏm đá vôi lộ trên đỉnh dốc trái */}
      <path d="M0 138 L26 104 L44 126 L66 98 L86 124 L108 108 L124 140 L0 148 Z" fill="#9aa5a1" opacity="0.85" />
      <path
        d="M26 104 l8 34 M66 98 l6 38 M108 108 l4 30"
        fill="none" stroke="#75827d" strokeWidth="3" opacity="0.8"
      />
      {/* lớp đất mặt mỏng trên đá: hai đoạn né tâm hotspot trên mặt dốc */}
      <path d="M0 146 L212 160 L212 176 L0 164 Z" fill="#7a5a3e" opacity="0.9" />
      <path d="M452 272 L522 352 L506 362 L438 284 Z" fill="#7a5a3e" opacity="0.9" />
      <path
        d="M30 164 v12 M78 168 v13 M128 172 v12 M178 176 v11 M470 300 l-9 10 M492 330 l-9 10"
        stroke="#5d4630" strokeWidth="3" strokeLinecap="round" opacity="0.85"
      />
      {/* taluy đường cắt: mặt đường phẳng cắt vào sườn + vách đá phân lớp */}
      <path d="M188 222 L332 222 L332 236 L188 236 Z" fill="#b9a888" />
      <path d="M188 236 L332 236 L318 286 L202 286 Z" fill="#a8a49b" />
      <path
        d="M194 250 h132 M198 264 h124 M202 278 h116"
        stroke="#8b877d" strokeWidth="3.4" opacity="0.9"
      />
      <path
        d="M228 236 l10 18 l-8 14 l12 18 M282 236 l-8 16 l10 14 l-6 20"
        fill="none" stroke="#6f6a60" strokeWidth="3.2" strokeLinecap="round"
      />
      {/* vệt nước rỉ trên vách taluy, đậm dần theo t */}
      <path
        className="gm-scene-anim"
        d="M246 238 q3 22 -2 44 M300 238 q4 20 0 42"
        fill="none" stroke="#7c5636" strokeWidth="5" strokeLinecap="round" opacity={lerp(0.15, 0.8, t)}
      />
      {/* rãnh thoát nước mặt sườn dạng bậc, nước chảy mạnh dần theo t */}
      <path
        d="M132 186 L152 222 L138 258 L158 294 L146 332"
        fill="none" stroke="#8d949c" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"
      />
      <path
        className="gm-scene-anim"
        d="M132 186 L152 222 L138 258 L158 294 L146 332"
        fill="none" stroke="#7fa8c4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="13 9" opacity={lerp(0.25, 0.95, t)}
      />
      {/* đường đồng mức mờ + hàng cây hồi trồng theo đường đồng mức */}
      <path
        d="M8 208 Q70 196 128 206 M14 332 Q110 318 214 330"
        fill="none" stroke="#5f7a63" strokeWidth="2.6" strokeDasharray="7 7" opacity="0.65"
      />
      <ConicalTree x={36} y={204} s={0.62} />
      <ConicalTree x={84} y={200} s={0.56} leaf="#52755a" />
      <ConicalTree x={58} y={330} s={0.78} />
      <ConicalTree x={208} y={336} s={0.7} leaf="#52755a" />
      {/* mặt cắt đá vôi nứt ở chân dốc trái: phân lớp + khe nứt */}
      <path d="M0 450 L0 368 L196 368 L238 450 Z" fill="#9aa5a1" opacity="0.55" />
      <path
        d="M0 392 h212 M0 418 h226"
        stroke="#75827d" strokeWidth="3.4" opacity="0.7"
      />
      <path
        d="M52 368 l12 26 l-10 22 l14 34 M128 368 l-10 24 l12 20 l-8 38 M186 372 l10 24 l-8 20"
        fill="none" stroke="#5f6b66" strokeWidth="3.4" strokeLinecap="round" opacity="0.85"
      />
      {/* đá tảng lăn: chân dốc trái và giữa sườn (bị mảng trượt phủ khi t cao) */}
      <path d="M282 420 L300 392 L330 390 L344 416 L330 434 L296 434 Z" fill="#8f9791" stroke="#6f7a74" strokeWidth="3" />
      <path d="M300 392 l10 20 l-6 22 M330 390 l-8 22" fill="none" stroke="#6f7a74" strokeWidth="3" />
      <path d="M458 306 L474 284 L496 288 L502 310 L486 324 L464 322 Z" fill="#8f9791" stroke="#6f7a74" strokeWidth="3" />
      <path d="M474 284 l6 18 l-8 20" fill="none" stroke="#6f7a74" strokeWidth="3" />
      <ellipse cx="314" cy="438" rx="38" ry="7" fill="#5d5648" opacity="0.35" />
    </g>
  );
}

/* ================= Frost — giữ ấm Mẫu Sơn =================
   Nhà trình tường, vườn đào/hồng cành trơ, luống rau cải phủ nilon,
   chuồng trâu quây bạt, củi xếp hiên nhà, sương mù thung lũng lớp mỏng,
   mái ngói âm dương phủ băng. Không tuyết rơi. */
export function FrostDetails({ t: rawT }: { t: number }): ReactNode {
  const t = clampT(rawT);
  const ice = lerp(0.15, 1, t);
  return (
    <g aria-hidden="true">
      {/* nhà trình tường trên sườn núi trái, mái âm dương phủ băng theo t */}
      <path d="M170 224 L238 224 L244 236 L164 236 Z" fill="#8d9aa5" />
      <RammedEarthHouse x={203} y={224} s={0.92} frost={lerp(0.1, 0.75, t)} />
      {/* củi xếp cạnh nhà trình tường */}
      <g fill="#a97c50" stroke="#7a5636" strokeWidth="2">
        <circle cx="256" cy="216" r="7" /><circle cx="270" cy="216" r="7" />
        <circle cx="263" cy="204" r="7" /><circle cx="256" cy="192" r="6" />
      </g>
      {/* sương mù thung lũng lớp mỏng, dày dần theo t (không tuyết rơi) */}
      <ellipse
        className="gm-scene-anim" style={tr(lerp(0, 14, t), 0)}
        cx="305" cy="240" rx="122" ry="13" fill="#f4f8fb" opacity={lerp(0.16, 0.45, t)}
      />
      <ellipse
        className="gm-scene-anim" style={tr(lerp(0, -12, t), 0)}
        cx="465" cy="256" rx="82" ry="11" fill="#f4f8fb" opacity={lerp(0.12, 0.4, t)}
      />
      {/* vườn đào/hồng Mẫu Sơn cành trơ + rào tre, sương muối bám cành theo t */}
      <path
        d="M298 352 v-20 M330 352 v-20 M362 352 v-20 M394 352 v-20 M420 352 v-20 M292 340 h134 M292 349 h134"
        stroke="#8a7a52" strokeWidth="3.4" strokeLinecap="round"
      />
      <path
        d="M326 330 V282 M326 300 L302 274 M326 292 L350 266 M326 282 L314 254 M326 282 L340 252"
        fill="none" stroke="#5d4037" strokeWidth="5.4" strokeLinecap="round"
      />
      <path
        d="M388 328 V284 M388 302 L366 278 M388 294 L410 270 M388 284 L378 258 M388 284 L400 256"
        fill="none" stroke="#5d4037" strokeWidth="5" strokeLinecap="round"
      />
      <g fill="#c98a7a" opacity="0.85">
        <circle cx="304" cy="272" r="4" /><circle cx="348" cy="264" r="4" /><circle cx="340" cy="250" r="3.6" />
        <circle cx="368" cy="276" r="4" /><circle cx="408" cy="268" r="4" /><circle cx="400" cy="254" r="3.6" />
      </g>
      <path
        className="gm-scene-anim"
        d="M302 274 L326 300 L350 266 M366 278 L388 302 L410 270"
        fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity={ice}
      />
      {/* chuồng trâu quây bạt: mảng bạt phủ sườn mái trái + dây buộc
          (chỉ sườn trái để né tâm hotspot ngay trên nóc chuồng) */}
      <path d="M24 306 L58 288 L68 300 L34 318 Z" fill="#7d94a8" opacity="0.92" />
      <path
        d="M38 300 l4 14 M56 292 l4 14"
        stroke="#5b7285" strokeWidth="3" strokeLinecap="round"
      />
      <path
        className="gm-scene-anim"
        d="M34 318 L68 300"
        fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" opacity={ice}
      />
      {/* luống rau cải phủ nilon che sương (trái) */}
      <path d="M236 436 L242 404 L328 404 L334 436 Z" fill="#8a6b4a" />
      <path
        d="M250 406 q6 -14 14 -6 q4 -12 13 -5 q5 -11 13 -4 q6 -10 13 -3 q7 -8 13 2"
        fill="none" stroke="#6d8a5f" strokeWidth="6" strokeLinecap="round"
      />
      <path
        className="gm-scene-anim"
        d="M240 408 Q285 376 330 408 L330 416 Q285 388 240 416 Z"
        fill="#e8f2f8" opacity={lerp(0.4, 0.78, t)}
      />
      {/* luống rau cải phủ nilon (phải, trước hiên nhà) */}
      <path d="M604 440 L610 412 L694 412 L700 440 Z" fill="#8a6b4a" />
      <path
        d="M618 414 q6 -13 13 -5 q4 -11 12 -4 q5 -10 12 -3 q6 -9 12 -2 q7 -7 12 2"
        fill="none" stroke="#6d8a5f" strokeWidth="6" strokeLinecap="round"
      />
      <path
        className="gm-scene-anim"
        d="M608 416 Q651 388 696 416 L696 423 Q651 398 608 423 Z"
        fill="#e8f2f8" opacity={lerp(0.4, 0.78, t)}
      />
      {/* củi xếp hiên nhà chính */}
      <g fill="#a97c50" stroke="#7a5636" strokeWidth="2.2">
        <circle cx="668" cy="384" r="9" /><circle cx="686" cy="384" r="9" /><circle cx="704" cy="384" r="9" />
        <circle cx="677" cy="368" r="9" /><circle cx="695" cy="368" r="9" />
        <circle cx="686" cy="352" r="8" />
      </g>
      <path
        d="M668 384 h.1 M686 384 h.1 M704 384 h.1 M677 368 h.1 M695 368 h.1"
        stroke="#7a5636" strokeWidth="3.4" strokeLinecap="round"
      />
      {/* mái ngói âm dương của nhà chính phủ băng: vệt ngói dọc + lớp băng theo t */}
      <path
        d="M574 300 q10 -14 22 -22 M600 306 V276 M626 300 q-10 -14 -22 -22"
        fill="none" stroke="#5d4634" strokeWidth="3" strokeLinecap="round" opacity="0.55"
      />
      <path
        className="gm-scene-anim"
        d="M552 304 L600 268 L648 304 L636 304 L600 280 L564 304 Z"
        fill="#ffffff" opacity={lerp(0.1, 0.8, t)}
      />
    </g>
  );
}

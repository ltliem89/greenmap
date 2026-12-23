import type { CSSProperties, ReactNode } from 'react';

/**
 * Chi tiết đời thật Lạng Sơn cho 3 cảnh GreenMap 0.3.6 (lớp giữa:
 * chèn sau nền, trước nhân vật/hotspot). Vector thuần, viewBox 800×450.
 * - t: intensity 0.34..1 (sàn hậu quả tốt không xóa hiện tượng).
 * - Không chữ/số/logo, không nhân vật mới, không màu phán xét an toàn.
 * - Chi tiết lớn cách tâm hotspot ≥55px, không che nhóm nhân vật:
 *   MountainFlood hotspot px (144,95)(304,329)(440,387)(560,306)(176,234)(160,378), người ~(716,294)
 *   Landslide     hotspot px (304,140)(400,239)(576,392)(464,414)(704,95)(736,351),  người ~(738,384)
 *   Frost         hotspot px (192,347)(392,414)(96,392)(304,248)(544,405)(656,216),  người ~(498,400)
 * - Deterministic, mỗi cảnh ≤60 phần tử SVG; biến đổi theo t dùng gm-scene-anim.
 */
const clampT = (t: number): number => (Number.isNaN(t) ? 0.45 : Math.min(1, Math.max(0, t)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tr = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });

/** Cây hồi/quế: tán tháp nhọn nhiều tầng, thân thẳng — cây đặc sản vùng núi Lạng Sơn. */
function ConicalTree({ x, y, s = 1, leaf = '#4a6b52', flip = false }: { x: number; y: number; s?: number; leaf?: string; flip?: boolean }): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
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
  { x, y, s = 1, frost = 0, wall = '#c8a87e', roof = '#7a5c48' }:
  { x: number; y: number; s?: number; frost?: number; wall?: string; roof?: string },
): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-36" y="-46" width="72" height="46" fill={wall} stroke="#9a7b55" strokeWidth="2" />
      <path d="M-36 -34 h72 M-36 -22 h72 M-36 -11 h72" stroke="#a98a5f" strokeWidth="2.4" opacity="0.8" />
      <rect x="-8" y="-30" width="16" height="30" fill="#4e3a28" />
      <rect x="-28" y="-38" width="13" height="13" fill="#6d5640" />
      <rect x="16" y="-38" width="13" height="13" fill="#6d5640" />
      <path d="M-48 -44 Q-24 -72 0 -74 Q24 -72 48 -44 Q24 -54 0 -54 Q-24 -54 -48 -44 Z" fill={roof} />
      <path
        d="M-34 -52 q6 -9 12 -13 M-14 -58 q3 -8 8 -12 M8 -58 q5 -6 10 -9 M26 -54 q6 -5 11 -6"
        fill="none" stroke="#5d4634" strokeWidth="2.4" strokeLinecap="round"
      />
      {frost > 0 && (
        /* bang gia bam mai: vet trong xam-xanh nam TRONG long mai, doc do doc mai,
           khong phu trang toan mai (doc thanh tuyet) */
        <g className="gm-scene-anim" fill="none" stroke="#cfe3ee" strokeLinecap="round" opacity={frost}>
          <path d="M-38 -50 Q-20 -64 -4 -66" strokeWidth="5" />
          <path d="M-24 -52 Q-12 -62 2 -64" strokeWidth="3.6" />
          <path d="M38 -50 Q20 -64 6 -66" strokeWidth="5" />
          <path d="M24 -52 Q12 -62 -2 -64" strokeWidth="3.6" />
        </g>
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
      <RammedEarthHouse x={58} y={162} s={0.8} wall="#d3b48c" roof="#8a5a3b" />
      <path
        d="M16 180 v-13 M34 180 v-13 M82 180 v-13 M100 180 v-13 M10 172 h30 M76 172 h30 M10 179 h30 M76 179 h30"
        stroke="#8a7a52" strokeWidth="3.2" strokeLinecap="round"
      />
      {/* cây hồi/quế tán tháp: sườn đồi giữa và ven đường trái */}
      <ConicalTree x={238} y={218} s={0.74} leaf="#52755a" flip />
      <ConicalTree x={118} y={344} s={0.98} leaf="#435f4e" />
      {/* cột điện bê tông LE duong deo (ngoai span cau tran 300-470, chan
          cot tren be le duong) + dây võng thêm khi mưa gió (t) */}
      <g>
        <path d="M202 374 L208 270 L214 374 Z" fill="#b6bcc2" />
        <rect x="196" y="368" width="24" height="10" rx="2" fill="#9aa5a1" />
        <path d="M186 282 h44 M192 298 h32" stroke="#8d949c" strokeWidth="5" strokeLinecap="round" />
        <path d="M480 374 L486 274 L492 374 Z" fill="#b6bcc2" />
        <rect x="474" y="368" width="24" height="10" rx="2" fill="#9aa5a1" />
        <path d="M464 286 h44 M470 302 h32" stroke="#8d949c" strokeWidth="5" strokeLinecap="round" />
      </g>
      <path
        className="gm-scene-anim" style={tr(0, lerp(0, 4, t))}
        d="M0 288 Q100 306 188 284 Q330 308 466 288 M228 284 Q350 304 506 288"
        fill="none" stroke="#5b6670" strokeWidth="2.6" opacity="0.85"
      />
      {/* biển báo tam giác không chữ, pictogram DUONG NGAP NUOC (mat duong
          + dai nuoc ngang), khong phai song bien giua vung nui */}
      <g transform="translate(56 376)">
        <path d="M0 0 V-36" stroke="#7d858d" strokeWidth="5" strokeLinecap="round" />
        <path d="M0 -72 L24 -36 L-24 -36 Z" fill="#f3e5c3" stroke="#b45309" strokeWidth="5" strokeLinejoin="round" />
        <path d="M-13 -38 L-6 -52 M13 -38 L6 -52" fill="none" stroke="#6d5640" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M-14 -44 q4.5 -4 9 0 t9 0 t9 0"
          fill="none" stroke="#4f86a8" strokeWidth="3.6" strokeLinecap="round"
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
      <path d="M200 228 L318 228 L318 240 L200 240 Z" fill="#b9a888" opacity="0.9" />
      <path d="M200 240 L318 240 L308 280 L210 280 Z" fill="#a8a49b" opacity="0.82" />
      <path
        d="M206 252 h104 M210 264 h96 M214 274 h88"
        stroke="#8b877d" strokeWidth="3" opacity="0.8"
      />
      <path
        d="M234 240 l8 14 l-6 12 l10 14 M282 240 l-6 13 l8 11 l-5 16"
        fill="none" stroke="#6f6a60" strokeWidth="3" strokeLinecap="round" opacity="0.85"
      />
      {/* vệt nước rỉ trên vách taluy, đậm dần theo t */}
      <path
        className="gm-scene-anim"
        d="M252 242 q3 18 -2 36 M296 242 q3 16 0 34"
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
      <ConicalTree x={36} y={204} s={0.66} leaf="#435f4e" />
      <ConicalTree x={84} y={200} s={0.5} leaf="#5d8069" flip />
      <ConicalTree x={58} y={330} s={0.84} leaf="#52755a" flip />
      <ConicalTree x={208} y={336} s={0.62} leaf="#46685c" />
      {/* mặt cắt đá vôi nứt ở chân dốc trái: phân lớp + khe nứt */}
      {/* mat cat chan doc thu nho o goc trai-duoi, mo nhe: khong phu che canh/hotspot */}
      <path d="M0 450 L0 398 L150 398 L182 450 Z" fill="#9aa5a1" opacity="0.38" />
      <path
        d="M0 418 h162 M0 436 h172"
        stroke="#75827d" strokeWidth="3" opacity="0.55"
      />
      <path
        d="M44 398 l10 20 l-8 18 l10 14 M108 398 l-8 18 l9 16 l-6 18"
        fill="none" stroke="#5f6b66" strokeWidth="3" strokeLinecap="round" opacity="0.7"
      />
      {/* đá tảng lăn: chân dốc trái và giữa sườn (bị mảng trượt phủ khi t cao) */}
      <path d="M282 420 L300 392 L330 390 L344 416 L330 434 L296 434 Z" fill="#8f9791" stroke="#6f7a74" strokeWidth="3" />
      <path d="M300 392 l10 20 l-6 22 M330 390 l-8 22" fill="none" stroke="#6f7a74" strokeWidth="3" />
      <path d="M458 306 L474 284 L496 288 L502 310 L486 324 L464 322 Z" fill="#8f9791" stroke="#6f7a74" strokeWidth="3" />
      <path d="M474 284 l6 18 l-8 20" fill="none" stroke="#6f7a74" strokeWidth="3" />
      <ellipse cx="314" cy="438" rx="38" ry="7" fill="#5d5648" opacity="0.35" />
      {/* cot dien that canh duong/nha cho hotspot chim-dau-cot 704,~95:
          than cot tu duoi vat chim xuong chan duong 384, xa/ day dien */}
      <path d="M712 384 L718 124 L724 384 Z" fill="#b6bcc2" />
      <rect x="706" y="378" width="24" height="10" rx="2" fill="#9aa5a1" />
      <path d="M696 140 h44 M702 158 h32" stroke="#8d949c" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M520 150 Q620 172 698 142 M740 142 Q772 152 800 146"
        fill="none" stroke="#5b6670" strokeWidth="2.6" opacity="0.85"
      />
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
      {/* nhà trình tường trên nền sân đất phẳng đào vào sườn núi (không lọt/lơ
          giữa sườn): sân phẳng + tường đá chắn đất + bậc thang xuống ruộng */}
      <path d="M148 224 H262 L268 238 H142 Z" fill="#a8b8a2" />
      <path d="M142 238 H268 L258 272 H156 Z" fill="#8d9aa5" />
      <path d="M156 250 H262 M162 262 H260" stroke="#6d7d8a" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M238 272 l14 12 M228 284 l14 12" stroke="#7a6a52" strokeWidth="5" strokeLinecap="round" />
      <RammedEarthHouse x={203} y={224} s={0.92} frost={lerp(0.15, 0.9, t)} wall="#cbb086" roof="#6d5240" />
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
      {/* dao/hong mua ret: canh tro + nu nho mau nau-xam, KHONG cham hong (sai mua) */}
      <g fill="#8a6b52" opacity="0.9">
        <circle cx="304" cy="272" r="2.8" /><circle cx="348" cy="264" r="2.8" /><circle cx="340" cy="250" r="2.4" />
        <circle cx="368" cy="276" r="2.8" /><circle cx="408" cy="268" r="2.8" /><circle cx="400" cy="254" r="2.4" />
      </g>
      <path
        className="gm-scene-anim"
        d="M308 280 L326 298 M344 272 L330 294 M372 284 L388 300 M404 276 L392 296"
        fill="none" stroke="#cfe3ee" strokeWidth="3.4" strokeLinecap="round" opacity={ice}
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
        fill="none" stroke="#cfe3ee" strokeWidth="3.4" strokeLinecap="round" opacity={ice}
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
        fill="#dbe9f2" opacity={lerp(0.35, 0.66, t)}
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
        fill="#dbe9f2" opacity={lerp(0.35, 0.66, t)}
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
      {/* vet bang trong long mai nha chinh (dinh 600,291; mep 538/662,330), khong phu trang/lo lung */}
      <g className="gm-scene-anim" fill="none" stroke="#d7e8f2" strokeLinecap="round" opacity={lerp(0.15, 0.85, t)}>
        <path d="M556 326 L590 304" strokeWidth="5" />
        <path d="M644 326 L612 304" strokeWidth="5" />
      </g>
    </g>
  );
}

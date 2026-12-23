import { useState, type WheelEvent } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import {
  CODE_TO_PROVINCE_ID,
  GREENMAP_LOCK_POS,
  GREENMAP_SVG_PROVINCES,
  GREENMAP_VIEWBOX,
  GREENMAP_WORLD_TRANSFORM,
  type GreenMapSvgProvince,
} from '../data/vietnamMapSvg';
import type { OpenProvinceId } from '../types';

interface VietnamAtlasSvgProps {
  onOpenProvince: (id: OpenProvinceId) => void;
  onSelectLocked: (label?: string) => void;
}

const HERO_LABEL_ANCHORS: Record<string, { x: number; y: number; dx: number; dy: number; anchor: 'start' | 'end'; color: string; short: string }> = {
  '20': { x: 608, y: 184, dx: 48, dy: -8, anchor: 'start', color: '#b30000', short: 'Lạng Sơn' },
  '91': { x: 406, y: 1384, dx: -66, dy: 28, anchor: 'end', color: '#6d28d9', short: 'An Giang' },
  '92': { x: 500, y: 1412, dx: 64, dy: 24, anchor: 'start', color: '#d95f00', short: 'Cần Thơ' },
};

export function VietnamAtlasSvg({ onOpenProvince, onSelectLocked }: VietnamAtlasSvgProps) {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [shakingCode, setShakingCode] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const handleProvinceClick = (prov: GreenMapSvgProvince) => {
    const mappedId = CODE_TO_PROVINCE_ID[prov.code];
    if (prov.isHero && (mappedId === 'lang-son' || mappedId === 'an-giang' || mappedId === 'can-tho')) {
      onOpenProvince(mappedId);
      return;
    }
    setShakingCode(prov.code);
    window.setTimeout(() => {
      setShakingCode((curr) => (curr === prov.code ? null : curr));
    }, 480);
    onSelectLocked(prov.name);
  };

  const handleWheel = (e: WheelEvent<SVGSVGElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setZoom((z) => Math.max(1, Math.min(2.6, Number((z + (e.deltaY < 0 ? 0.25 : -0.25)).toFixed(2)))));
  };

  const hoveredProv = hoveredCode ? GREENMAP_SVG_PROVINCES.find((p) => p.code === hoveredCode) : null;

  return (
    <div className="relative w-full h-full min-h-[440px] lg:h-[630px] bg-[#fffdf7] border border-[#e3d3b8] rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between shadow-sm">
      {/* Top header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#efe3cc] shrink-0">
        <div>
          <p className="text-sm font-bold text-[#4a2c14]">
            Bản đồ Việt Nam GreenMap (34 tỉnh/thành)
          </p>
          <p className="text-xs text-[#6b4423]">
            Chạm vào <strong>Lạng Sơn</strong>, <strong>An Giang</strong> hoặc <strong>Cần Thơ</strong> để mở bài học game hóa &amp; bản đồ vùng mô phỏng.
          </p>
        </div>

        {/* Zoom controls (44px touch targets) */}
        <div className="inline-flex items-center gap-1.5 shrink-0" role="group" aria-label="Phóng to thu nhỏ bản đồ">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
            disabled={zoom <= 1}
            aria-label="Thu nhỏ bản đồ"
            className="w-11 h-11 rounded-lg border border-[#d6c2a1] bg-white text-[#4a2c14] hover:bg-[#fff4e4] disabled:opacity-40 flex items-center justify-center cursor-pointer"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.3).toFixed(2))))}
            aria-label="Phóng to bản đồ"
            className="w-11 h-11 rounded-lg border border-[#d6c2a1] bg-white text-[#4a2c14] hover:bg-[#fff4e4] flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Đặt lại tỉ lệ bản đồ"
              className="w-11 h-11 rounded-lg border border-[#d6c2a1] bg-white text-[#4a2c14] hover:bg-[#fff4e4] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Hover status tooltip */}
      <div className="min-h-5 mt-1.5 flex items-center justify-between text-xs text-[#6b4423] px-1 shrink-0">
        <span className="min-w-0 break-words">
          {hoveredProv ? (
            <>
              <strong className="text-[#4a2c14]">{hoveredProv.name}</strong>
              {' · '}
              {hoveredProv.isHero ? 'Đang mở — bấm để vào bài học & bản đồ vùng mô phỏng' : 'Đang khóa — chưa mở dữ liệu'}
            </>
          ) : (
            'Gợi ý: giữ Ctrl + cuộn chuột hoặc dùng nút +/- để phóng to.'
          )}
        </span>
      </div>

      {/* Exact GreenMap Vietnam SVG */}
      <div className="relative flex-1 min-h-[380px] overflow-hidden flex items-center justify-center">
        <svg
          viewBox={GREENMAP_VIEWBOX}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label="Bản đồ Việt Nam GreenMap với 3 tỉnh đang mở là Lạng Sơn, An Giang và Cần Thơ"
          onWheel={handleWheel}
          className="block w-full h-full max-h-[510px] select-none transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: '50% 50%',
          }}
        >
          <g transform={GREENMAP_WORLD_TRANSFORM}>
            <g>
              {GREENMAP_SVG_PROVINCES.map((prov) => {
                const isHovered = hoveredCode === prov.code;
                return (
                  <path
                    key={prov.code}
                    d={prov.d}
                    data-code={prov.code}
                    role={prov.isHero ? 'button' : undefined}
                    tabIndex={prov.isHero ? 0 : -1}
                    aria-label={
                      prov.isHero
                        ? `${prov.name} — đang mở, bấm để vào bài học và bản đồ vùng mô phỏng`
                        : `${prov.name} — đang khóa`
                    }
                    fill={isHovered && prov.isHero ? prov.selFill : prov.fill}
                    stroke={prov.isHero ? '#fffaf0' : 'rgba(146,84,32,0.45)'}
                    strokeWidth={prov.isHero ? (isHovered ? 3.2 : 1.9) : 1.15}
                    strokeLinejoin="round"
                    opacity={hoveredCode && !isHovered ? (prov.isHero ? 0.92 : 0.65) : 1}
                    style={{
                      cursor: 'pointer',
                      transition: 'opacity 180ms ease, filter 180ms ease',
                      filter: isHovered
                        ? prov.isHero
                          ? 'drop-shadow(0 4px 8px rgba(74,44,20,0.45))'
                          : 'brightness(1.06)'
                        : undefined,
                    }}
                    onMouseEnter={() => setHoveredCode(prov.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    onClick={() => handleProvinceClick(prov)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleProvinceClick(prov);
                      }
                    }}
                  />
                );
              })}
            </g>

            {/* Lock icons on locked provinces (ported from original GreenMap HTML) */}
            <g aria-hidden="true" pointerEvents="none">
              {GREENMAP_SVG_PROVINCES.filter((p) => !p.isHero).map((prov) => {
                const pos = GREENMAP_LOCK_POS[prov.code];
                if (!pos) return null;
                const w = Math.max(17, Math.min(26, pos[2] * 1.05));
                const sc = w / 16;
                const isShaking = shakingCode === prov.code;
                return (
                  <g
                    key={`lock-${prov.code}`}
                    transform={`translate(${pos[0]} ${pos[1] - 1.5 * sc}) scale(${sc})`}
                    opacity={hoveredCode && hoveredCode !== prov.code ? 0.55 : 0.9}
                  >
                    <g className={isShaking ? 'lock-shake' : undefined}>
                      <path
                        d="M-3.6-1v-3a3.6 3.6 0 0 1 7.2 0v3"
                        fill="none"
                        stroke="#4a2c14"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                      <rect
                        x="-5.4"
                        y="-1.3"
                        width="10.8"
                        height="8.6"
                        rx="2"
                        fill="#fffaf0"
                        stroke="#4a2c14"
                        strokeWidth="1.5"
                      />
                      <circle cx="0" cy="2.6" r="1.2" fill="#4a2c14" />
                    </g>
                  </g>
                );
              })}
            </g>

            {/* Clear callout labels for the 3 open hero provinces */}
            <g pointerEvents="none" fontFamily="Be Vietnam Pro, system-ui, sans-serif">
              {Object.entries(HERO_LABEL_ANCHORS).map(([code, info]) => {
                const tx = info.x + info.dx;
                const ty = info.y + info.dy;
                return (
                  <g key={`lbl-${code}`}>
                    <line
                      x1={info.x}
                      y1={info.y}
                      x2={tx + (info.anchor === 'start' ? -6 : 6)}
                      y2={ty - 4}
                      stroke={info.color}
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <circle cx={info.x} cy={info.y} r="8" fill={info.color} stroke="#fffaf0" strokeWidth="3.5" />
                    <text
                      x={tx}
                      y={ty}
                      textAnchor={info.anchor}
                      fill={info.color}
                      stroke="#fffaf0"
                      strokeWidth="8"
                      paintOrder="stroke"
                      fontSize="40"
                      fontWeight="800"
                    >
                      {info.short}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
      </div>

      {/* Bottom legend */}
      <div className="pt-3 mt-2 border-t border-[#efe3cc] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-[#4a2c14]">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: '#ee2b2b' }} />
          Lạng Sơn
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: '#9333ea' }} />
          An Giang
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: '#ff7d00' }} />
          Cần Thơ
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#6b4423]">
          <span className="w-3 h-3 rounded-sm inline-block bg-[#eadfcb] border border-[#b59f82]" />
          31 tỉnh đang khóa
        </span>
      </div>
    </div>
  );
}

import React from 'react';
import { DIRECTION_CHIPS, FAMILY_CHIPS } from '../lib/copyAndBudget';
import type { DirectionStatus } from '../types';

interface SituationStripProps {
  directionStatus: DirectionStatus;
  angleDiffDeg: number | null;
  headingDeg: number | null;
  isGray: boolean;
  isStop: boolean;
  hasFamilyCard: boolean;
}

/**
 * Compact visual reference cards for core situations (VIỆC 3.7):
 * Hướng tới · Đi ra xa · Đi ngang · Đứng yên · Dừng lại · Thẻ gia đình · Thiếu dữ liệu.
 * Heading arrow rotates to match actual headingDeg when available.
 */
export const SituationStrip: React.FC<SituationStripProps> = ({
  directionStatus,
  headingDeg,
  isGray,
  isStop,
  hasFamilyCard,
}) => {
  const arrowRotation = headingDeg !== null ? Math.round(headingDeg) : 0;

  const items = [
    {
      id: 'toward',
      label: DIRECTION_CHIPS.toward.label,
      active: directionStatus === 'toward',
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <circle cx="24" cy="18" r="7" fill="#fecaca" stroke="#991b1b" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="6" y1="18" x2="18" y2="18" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />
          <polyline points="14,13 19,18 14,23" fill="none" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: 'away',
      label: DIRECTION_CHIPS.away.label,
      active: directionStatus === 'away',
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <circle cx="12" cy="18" r="7" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="30" y1="18" x2="18" y2="18" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          <polyline points="22,13 17,18 22,23" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 22 18)" />
        </svg>
      ),
    },
    {
      id: 'lateral',
      label: DIRECTION_CHIPS.lateral.label,
      active: directionStatus === 'lateral',
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <circle cx="18" cy="24" r="6" fill="#fde68a" stroke="#92400e" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="6" y1="12" x2="30" y2="12" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <polyline points="25,7 30,12 25,17" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: 'stationary',
      label: DIRECTION_CHIPS.stationary.label,
      active: directionStatus === 'stationary',
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <circle cx="18" cy="18" r="10" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="18" cy="18" r="5" fill="#1d4ed8" />
        </svg>
      ),
    },
    {
      id: 'stop',
      label: 'Dừng lại',
      active: isStop,
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <polygon points="12,6 24,6 30,12 30,24 24,30 12,30 6,24 6,12" fill="#fee2e2" stroke="#7f1d1d" strokeWidth="2" />
          <rect x="13" y="13" width="10" height="10" fill="#7f1d1d" rx="1" />
        </svg>
      ),
    },
    {
      id: 'family',
      label: FAMILY_CHIPS.card.label,
      active: hasFamilyCard,
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <rect x="6" y="8" width="24" height="20" rx="4" fill="#fff7ed" stroke="#c2410c" strokeWidth="2" />
          <line x1="11" y1="15" x2="25" y2="15" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
          <line x1="11" y1="21" x2="20" y2="21" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: 'gray',
      label: 'Thiếu dữ liệu',
      active: isGray,
      icon: (
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <circle cx="18" cy="18" r="12" fill="#e2e8f0" stroke="#334155" strokeWidth="2" strokeDasharray="3 3" />
          <text x="18" y="23" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">?</text>
        </svg>
      ),
    },
  ];

  return (
    <section
      aria-label="Ký hiệu tình huống cốt lõi"
      className="rounded-xl border border-slate-300 bg-white p-3"
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span>Ký hiệu tình huống (minh họa)</span>
        {headingDeg !== null && (
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-900">
            <svg
              viewBox="0 0 18 18"
              className="h-4 w-4"
              style={{ transform: `rotate(${arrowRotation}deg)` }}
              aria-hidden="true"
            >
              <polygon points="9,1 13,13 9,10 5,13" fill="#1d4ed8" />
            </svg>
            {arrowRotation}°
          </span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col items-center rounded-lg border px-1 py-1.5 text-center ${
              item.active
                ? 'border-slate-900 bg-slate-100 font-bold text-slate-950'
                : 'border-slate-200 bg-slate-50/70 font-medium text-slate-600'
            }`}
          >
            {item.icon}
            <span className="mt-1 text-xs leading-tight break-words">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

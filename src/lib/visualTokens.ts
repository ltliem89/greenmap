import type { AlertLevel } from '../types';

export interface LevelVisualToken {
  level: AlertLevel;
  shortLabel: string;
  glyph: string;
  /** Primary accent/stroke hex color */
  strokeHex: string;
  /** Soft surface background hex color */
  surfaceHex: string;
  /** High-contrast foreground text hex color on surfaceHex (WCAG >= 4.5:1) */
  textHex: string;
  /** Action box background hex color */
  actionBgHex: string;
  /** Action box foreground text hex color (WCAG >= 4.5:1) */
  actionTextHex: string;
  /** Grayscale-distinguishable border style */
  borderStyle: 'dashed' | 'solid' | 'double' | 'dotted';
  borderWidthPx: number;
  /** Distinct hatch class for colorblind/grayscale safety */
  hatchClass: string;
  /** Student marker halo hex (center dot stays fixed blue #1d4ed8) */
  studentHaloHex: string;
}

/**
 * Single source of truth for visual tokens across AlertPanel, StudentMarker,
 * FamilyCard, Mobile Bottom Sheet, and Map Legends (LỆNH 27).
 * No green "safe" status colors are used anywhere.
 */
export const STUDENT_DOT_HEX = '#1d4ed8';

export const RING_TOKENS = {
  danger500M: { extraM: 500, label: 'Mốc 500 m', color: '#7f1d1d', weight: 1.8, dashArray: '3 4' },
  strong1000M: { extraM: 1000, label: 'Mốc 1 km', color: '#b91c1c', weight: 1.6, dashArray: '5 5' },
  warn2000M: { extraM: 2000, label: 'Mốc 2 km', color: '#b45309', weight: 1.5, dashArray: '6 6' },
} as const;

export const VISUAL_TOKENS: Record<AlertLevel, LevelVisualToken> = {
  OFF: {
    level: 'OFF',
    shortLabel: 'Tắt',
    glyph: '○',
    strokeHex: '#475569',
    surfaceHex: '#f1f5f9',
    textHex: '#0f172a',
    actionBgHex: '#ffffff',
    actionTextHex: '#0f172a',
    borderStyle: 'dashed',
    borderWidthPx: 2,
    hatchClass: '',
    studentHaloHex: '#475569',
  },
  MONITOR: {
    level: 'MONITOR',
    shortLabel: 'Theo dõi',
    glyph: '◐',
    strokeHex: '#854d0e',
    surfaceHex: '#fefce8',
    textHex: '#422006',
    actionBgHex: '#ffffff',
    actionTextHex: '#1c1917',
    borderStyle: 'dashed',
    borderWidthPx: 2,
    hatchClass: '',
    studentHaloHex: '#a16207',
  },
  CAUTION_CLOSE: {
    level: 'CAUTION_CLOSE',
    shortLabel: 'Chú ý gần',
    glyph: '◒',
    strokeHex: '#92400e',
    surfaceHex: '#fde68a',
    textHex: '#451a03',
    actionBgHex: '#fffbeb',
    actionTextHex: '#451a03',
    borderStyle: 'dashed',
    borderWidthPx: 2,
    hatchClass: '',
    studentHaloHex: '#b45309',
  },
  WARN: {
    level: 'WARN',
    shortLabel: 'Cảnh báo',
    glyph: '◆',
    strokeHex: '#9a3412',
    surfaceHex: '#ffedd5',
    textHex: '#431407',
    actionBgHex: '#ffffff',
    actionTextHex: '#431407',
    borderStyle: 'dashed',
    borderWidthPx: 2,
    hatchClass: 'hatch-warn',
    studentHaloHex: '#c2410c',
  },
  STRONG: {
    level: 'STRONG',
    shortLabel: 'Cảnh báo mạnh',
    glyph: '▲',
    strokeHex: '#991b1b',
    surfaceHex: '#fee2e2',
    textHex: '#450a0a',
    actionBgHex: '#ffffff',
    actionTextHex: '#450a0a',
    borderStyle: 'solid',
    borderWidthPx: 2,
    hatchClass: 'hatch-strong',
    studentHaloHex: '#dc2626',
  },
  DANGER_STOP: {
    level: 'DANGER_STOP',
    shortLabel: 'Dừng lại',
    glyph: '■',
    strokeHex: '#7f1d1d',
    surfaceHex: '#fecaca',
    textHex: '#450a0a',
    actionBgHex: '#ffffff',
    actionTextHex: '#450a0a',
    borderStyle: 'double',
    borderWidthPx: 4,
    hatchClass: 'hatch-danger',
    studentHaloHex: '#7f1d1d',
  },
  UNKNOWN_GRAY: {
    level: 'UNKNOWN_GRAY',
    shortLabel: 'Chưa đủ dữ liệu',
    glyph: '?',
    strokeHex: '#334155',
    surfaceHex: '#e2e8f0',
    textHex: '#0f172a',
    actionBgHex: '#ffffff',
    actionTextHex: '#0f172a',
    borderStyle: 'dotted',
    borderWidthPx: 2,
    hatchClass: '',
    studentHaloHex: '#334155',
  },
};

export const FAMILY_CARD_STYLE: Record<'WARN' | 'STRONG' | 'DANGER_STOP', { border: string; bg: string; text: string; badge: string }> = {
  WARN: { border: '#c2410c', bg: '#fff7ed', text: '#431407', badge: 'Mức 1–2 km' },
  STRONG: { border: '#b91c1c', bg: '#fef2f2', text: '#450a0a', badge: 'Mức 500 m–1 km' },
  DANGER_STOP: { border: '#7f1d1d', bg: '#fee2e2', text: '#450a0a', badge: 'Mức dưới 500 m' },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function channelLuminance(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

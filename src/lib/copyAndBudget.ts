import type { AlertLevel, DirectionStatus } from '../types';

/**
 * Locked word budgets for student-facing UI (VIỆC 1).
 * 1 word = 1 whitespace-separated token ("1–2km", "±50m" count as 1 token).
 * Do NOT relax these constants after measuring.
 */
export const WORD_BUDGETS = {
  bannerMaxWords: 8,
  collapsedSheetMaxWords: 28,
  chipMaxWords: 3,
  primaryActionMaxWords: 8,
  afterActionMaxWords: 8,
  expandedImperativesMaxWords: 45,
  auxStatusLineMaxWords: 8,
  buttonMaxWords: 4,
  popupMaxWords: 20,
  captionMaxWords: 18,
  altMaxWords: 20,
  whyExplainMaxWords: 12,
  doNowMaxWords: 8,
} as const;

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/** 7 tokens (≤ 8 words): keeps both "MÔ PHỎNG" and "KHÔNG PHẢI CẢNH BÁO THẬT". */
export const COMPACT_BANNER_TEXT = 'MÔ PHỎNG: KHÔNG PHẢI CẢNH BÁO THẬT';

export interface LevelChipCopy {
  chip: string; // ≤ 3 words
  primaryAction: string; // ≤ 8 words
  afterAction: string; // ≤ 8 words (empty allowed)
  subNote: string; // short honesty note where required
  fullExplain: string; // shown on chip tap / aria-label
}

/**
 * Canonical 5+2 level chip system (VIỆC 1.4).
 * Distinct primary verbs across adjacent urgent levels:
 *   WARN -> Rẽ ra xa
 *   STRONG -> Quay đầu ngay
 *   DANGER_STOP -> Dừng lại ngay (inside: Đi ra ngoài)
 */
export const LEVEL_CHIP_COPY: Record<AlertLevel, LevelChipCopy> = {
  OFF: {
    chip: 'Tắt',
    primaryAction: 'Bật mô phỏng',
    afterAction: '',
    subNote: 'Chưa bật vị trí',
    fullExplain: 'Phiên mô phỏng đang tắt. Bấm Mô phỏng hoặc Bật GPS để bắt đầu luyện tập.',
  },
  MONITOR: {
    chip: 'Theo dõi',
    primaryAction: 'Quan sát',
    afterAction: '',
    subNote: 'Chưa phải kết luận an toàn',
    fullExplain: 'Em chưa đi về phía vùng mô phỏng. Vẫn theo dõi bản tin chính thức; chưa phải kết luận an toàn.',
  },
  CAUTION_CLOSE: {
    chip: 'Chú ý gần',
    primaryAction: 'Giữ khoảng cách',
    afterAction: 'Xem hướng đi',
    subNote: '',
    fullExplain: 'Em đang ở gần vùng mô phỏng nhưng chưa rõ hướng đi tới. Giữ khoảng cách và xem lại hướng.',
  },
  WARN: {
    chip: 'Cảnh báo',
    primaryAction: 'Rẽ ra xa',
    afterAction: 'Báo người lớn',
    subNote: '',
    fullExplain: 'Khoảng cách 1–2 km và đang hướng tới vùng mô phỏng. Rẽ ra xa khỏi vùng rồi báo người lớn.',
  },
  STRONG: {
    chip: 'Cảnh báo mạnh',
    primaryAction: 'Quay đầu ngay',
    afterAction: 'Báo người lớn',
    subNote: '',
    fullExplain: 'Khoảng cách 500 m–1 km và đang tiến gần vùng mô phỏng. Quay đầu ngay rồi báo người lớn.',
  },
  DANGER_STOP: {
    chip: 'Dừng lại',
    primaryAction: 'Dừng lại ngay',
    afterAction: 'Báo người lớn',
    subNote: '',
    fullExplain: 'Đã rất gần hoặc sát mép vùng mô phỏng (dưới 500 m). Dừng lại ngay rồi báo người lớn.',
  },
  UNKNOWN_GRAY: {
    chip: 'Thiếu dữ liệu',
    primaryAction: 'Đừng đi gần',
    afterAction: 'Hỏi thầy cô',
    subNote: 'Chưa rõ không có nghĩa là an toàn',
    fullExplain: 'Tín hiệu GPS yếu, cũ hoặc mất. Chưa rõ không có nghĩa là an toàn — đừng đi gần và hỏi thầy cô.',
  },
};

export const DANGER_INSIDE_PRIMARY_ACTION = 'Đi ra ngoài';

export const DIRECTION_CHIPS: Record<DirectionStatus, { label: string; explain: string }> = {
  toward: { label: 'Hướng tới', explain: 'Đang hướng tới mép vùng mô phỏng (góc ≤ 45°, 3 mẫu liên tiếp).' },
  away: { label: 'Đi ra xa', explain: 'Đang đi rời xa vùng mô phỏng. Màu trung tính, không phải xanh lá.' },
  lateral: { label: 'Đi ngang', explain: 'Đang đi ngang qua vùng mô phỏng, không tiến thẳng vào.' },
  stationary: { label: 'Đứng yên', explain: 'Tốc độ thấp, đứng yên nên chưa xác nhận hướng tới vùng.' },
  unknown: { label: 'Chưa rõ hướng', explain: 'Chưa đủ tín hiệu để biết hướng di chuyển so với vùng mô phỏng.' },
};

export function getDistanceBandChip(distanceM: number | null, inside: boolean): { chip: string; approx: string; explain: string } {
  if (inside) {
    return {
      chip: 'Trong vùng',
      approx: 'trong vùng',
      explain: 'Vị trí đang nằm trong vùng nguy cơ mô phỏng. Cần đi ra ngoài vùng.',
    };
  }
  if (distanceM === null || !Number.isFinite(distanceM)) {
    return {
      chip: 'Chưa rõ',
      approx: 'chưa rõ',
      explain: 'Chưa tính được khoảng cách tới mép vùng mô phỏng.',
    };
  }
  if (distanceM < 500) {
    return {
      chip: 'Dưới 500 m',
      approx: `~${Math.round(distanceM)}m`,
      explain: 'Cách mép vùng mô phỏng dưới 500 m (ước lượng).',
    };
  }
  if (distanceM <= 1000) {
    return {
      chip: '500 m–1 km',
      approx: `~${Math.round(distanceM)}m`,
      explain: 'Cách mép vùng mô phỏng trong khoảng 500 m–1 km (ước lượng).',
    };
  }
  if (distanceM <= 2000) {
    return {
      chip: '1–2 km',
      approx: `~${(distanceM / 1000).toFixed(1).replace('.', ',')}km`,
      explain: 'Cách mép vùng mô phỏng trong khoảng 1–2 km (ước lượng).',
    };
  }
  return {
    chip: 'Trên 2 km',
    approx: `~${(distanceM / 1000).toFixed(1).replace('.', ',')}km`,
    explain: 'Cách mép vùng mô phỏng trên 2 km (ước lượng).',
  };
}

export const SOURCE_CHIPS = {
  simZone: { label: 'Vùng mô phỏng', explain: 'Vùng giả định học tập, chưa khảo sát thực địa.' },
  unverified: { label: 'Chưa khóa nguồn', explain: 'Chưa xác nhận bởi cơ quan chuyên môn hay UBND.' },
} as const;

export const LANDMARK_NAME_STANDARD = 'Điểm tập kết minh họa';
export const LANDMARK_CHIP_STANDARD = 'Chưa kiểm chứng';

export const SENSOR_CHIPS = {
  sim: { label: 'Đang mô phỏng', explain: 'Đang dùng vị trí giả lập trong trình duyệt, không đọc GPS.' },
  gpsOk: { label: 'GPS trên máy', explain: 'Đang đọc GPS trực tiếp trên máy này, không lưu hay gửi đi.' },
  gpsLost: { label: 'Mất GPS', explain: 'Tín hiệu GPS yếu, cũ hoặc mất — chuyển xám Thiếu dữ liệu.' },
  gpsOff: { label: 'Chưa cấp quyền', explain: 'Chưa bật GPS. Em có thể luyện tập bằng chế độ Mô phỏng.' },
} as const;

export const FAMILY_CHIPS = {
  card: { label: 'Thẻ mô phỏng', explain: 'Chỉ là thẻ sự kiện luyện tập hiển thị ngay trên máy này.' },
  notSent: { label: 'Chưa gửi thật', explain: 'Ứng dụng chưa gửi tin nhắn hay vị trí tới gia đình.' },
  consentOk: { label: 'Đủ đồng ý', explain: 'Cả học sinh và gia đình đã bật đồng ý hai phía (mô phỏng).' },
  consentMissing: { label: 'Thiếu đồng ý', explain: 'Thiếu đồng ý hai phía nên không tạo thẻ gia đình.' },
} as const;

export function getCollapsedSheetStaticWords(level: AlertLevel, inside = false): number {
  const c = LEVEL_CHIP_COPY[level];
  const action = level === 'DANGER_STOP' && inside ? DANGER_INSIDE_PRIMARY_ACTION : c.primaryAction;
  // Row 1: [level chip] [distance band] [direction chip]
  // Row 2: [primaryAction] [Sau đó: afterAction]
  // Row 3: [Vùng mô phỏng] [Mô phỏng vị trí] [Chưa gửi thật]
  const parts = [
    c.chip,
    'Dưới 500 m',
    'Chưa rõ hướng',
    action,
    c.afterAction ? `Sau đó: ${c.afterAction}` : '',
    SOURCE_CHIPS.simZone.label,
    SENSOR_CHIPS.gpsOff.label,
    FAMILY_CHIPS.notSent.label,
  ];
  return parts.reduce((sum, p) => sum + countWords(p), 0);
}

export interface BudgetCheckRow {
  surface: string;
  words: number;
  budget: number;
  ok: boolean;
}

export function auditWordBudgets(): BudgetCheckRow[] {
  const rows: BudgetCheckRow[] = [
    {
      surface: 'Banner mô phỏng',
      words: countWords(COMPACT_BANNER_TEXT),
      budget: WORD_BUDGETS.bannerMaxWords,
      ok: countWords(COMPACT_BANNER_TEXT) <= WORD_BUDGETS.bannerMaxWords,
    },
  ];

  for (const [level, copy] of Object.entries(LEVEL_CHIP_COPY) as Array<[AlertLevel, LevelChipCopy]>) {
    rows.push({
      surface: `Chip mức ${level}`,
      words: countWords(copy.chip),
      budget: WORD_BUDGETS.chipMaxWords,
      ok: countWords(copy.chip) <= WORD_BUDGETS.chipMaxWords,
    });
    rows.push({
      surface: `Hành động ${level}`,
      words: countWords(copy.primaryAction),
      budget: WORD_BUDGETS.primaryActionMaxWords,
      ok: countWords(copy.primaryAction) <= WORD_BUDGETS.primaryActionMaxWords,
    });
    if (copy.afterAction) {
      rows.push({
        surface: `Sau đó ${level}`,
        words: countWords(copy.afterAction),
        budget: WORD_BUDGETS.afterActionMaxWords,
        ok: countWords(copy.afterAction) <= WORD_BUDGETS.afterActionMaxWords,
      });
    }
    const sheetWords = getCollapsedSheetStaticWords(level, false);
    rows.push({
      surface: `Sheet thu gọn ${level}`,
      words: sheetWords,
      budget: WORD_BUDGETS.collapsedSheetMaxWords,
      ok: sheetWords <= WORD_BUDGETS.collapsedSheetMaxWords,
    });
  }

  for (const [k, d] of Object.entries(DIRECTION_CHIPS)) {
    rows.push({
      surface: `Chip hướng ${k}`,
      words: countWords(d.label),
      budget: WORD_BUDGETS.chipMaxWords,
      ok: countWords(d.label) <= WORD_BUDGETS.chipMaxWords,
    });
  }

  for (const chip of [
    SOURCE_CHIPS.simZone.label,
    SOURCE_CHIPS.unverified.label,
    LANDMARK_CHIP_STANDARD,
    SENSOR_CHIPS.sim.label,
    SENSOR_CHIPS.gpsOk.label,
    SENSOR_CHIPS.gpsLost.label,
    SENSOR_CHIPS.gpsOff.label,
    FAMILY_CHIPS.card.label,
    FAMILY_CHIPS.notSent.label,
    FAMILY_CHIPS.consentOk.label,
    FAMILY_CHIPS.consentMissing.label,
  ]) {
    rows.push({
      surface: `Chip "${chip}"`,
      words: countWords(chip),
      budget: WORD_BUDGETS.chipMaxWords,
      ok: countWords(chip) <= WORD_BUDGETS.chipMaxWords,
    });
  }

  return rows;
}

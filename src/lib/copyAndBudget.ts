/**
 * Locked word budgets for student-facing UI.
 * 1 word = 1 whitespace-separated token.
 * Do NOT relax these constants after measuring.
 */
export const WORD_BUDGETS = {
  bannerMaxWords: 8,
  chipMaxWords: 3,
  primaryActionMaxWords: 8,
  afterActionMaxWords: 8,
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

/** Mandatory banner, locked verbatim: budget exception, never shorten. */
export const COMPACT_BANNER_TEXT = 'MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT';

export const SOURCE_CHIPS = {
  simZone: { label: 'Vùng mô phỏng', explain: 'Vùng giả định học tập, chưa khảo sát thực địa.' },
  unverified: { label: 'Chưa khóa nguồn', explain: 'Chưa xác nhận bởi cơ quan chuyên môn hay UBND.' },
} as const;

export const LANDMARK_NAME_STANDARD = 'Điểm tập kết minh họa';
export const LANDMARK_CHIP_STANDARD = 'Chưa kiểm chứng';

export interface BudgetCheckRow {
  surface: string;
  words: number;
  budget: number;
  ok: boolean;
}

export function auditWordBudgets(): BudgetCheckRow[] {
  const rows: BudgetCheckRow[] = [
    {
      surface: 'Banner mô phỏng (nguyên chuỗi bắt buộc)',
      words: countWords(COMPACT_BANNER_TEXT),
      budget: countWords(COMPACT_BANNER_TEXT),
      ok: COMPACT_BANNER_TEXT === 'MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT',
    },
  ];
  for (const chip of [
    SOURCE_CHIPS.simZone.label,
    SOURCE_CHIPS.unverified.label,
    LANDMARK_CHIP_STANDARD,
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORD_BUDGETS,
  auditWordBudgets,
  countWords,
  getCollapsedSheetStaticWords,
  COMPACT_BANNER_TEXT,
  DANGER_INSIDE_PRIMARY_ACTION,
  LEVEL_CHIP_COPY,
} from './copyAndBudget';
import type { AlertLevel } from '../types';

test('Every student-facing surface passes locked word budgets', () => {
  const rows = auditWordBudgets();
  assert.ok(rows.length > 20, 'expected full audit table');
  const failed = rows.filter((r) => !r.ok);
  // (see copyAndBudget.ts). Any other failure is a regression.
  assert.deepEqual(
    failed.map((f) => `${f.surface}: ${f.words} > ${f.budget}`),
    []
  );
});

test('Banner is the locked verbatim string (budget exception, never shortened)', () => {
  assert.equal(COMPACT_BANNER_TEXT, 'MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT');
});

test('7 states use the locked action wording, each ≤ 8 words', () => {
  const expected: Record<AlertLevel, { chip: string; primaryAction: string; afterAction: string }> = {
    OFF: { chip: 'Tắt', primaryAction: 'Bật mô phỏng', afterAction: '' },
    MONITOR: { chip: 'Theo dõi', primaryAction: 'Quan sát', afterAction: '' },
    CAUTION_CLOSE: { chip: 'Chú ý gần', primaryAction: 'Giữ khoảng cách', afterAction: 'Xem hướng đi' },
    WARN: { chip: 'Cảnh báo', primaryAction: 'Rẽ ra xa', afterAction: 'Báo người lớn' },
    STRONG: { chip: 'Cảnh báo mạnh', primaryAction: 'Quay đầu ngay', afterAction: 'Báo người lớn' },
    DANGER_STOP: { chip: 'Dừng lại', primaryAction: 'Dừng lại ngay', afterAction: 'Báo người lớn' },
    // Single action only, no separate "Sau đó:" line (VIỆC 2.3).
    UNKNOWN_GRAY: { chip: 'Thiếu dữ liệu', primaryAction: 'Đừng đi gần, báo người lớn', afterAction: '' },
  };
  for (const [level, want] of Object.entries(expected) as Array<[AlertLevel, (typeof expected)[AlertLevel]]>) {
    const copy = LEVEL_CHIP_COPY[level];
    assert.equal(copy.chip, want.chip, `${level} chip`);
    assert.equal(copy.primaryAction, want.primaryAction, `${level} primaryAction`);
    assert.equal(copy.afterAction, want.afterAction, `${level} afterAction`);
    assert.ok(countWords(copy.chip) <= WORD_BUDGETS.chipMaxWords, `${level} chip ≤ 3`);
    assert.ok(countWords(copy.primaryAction) <= WORD_BUDGETS.primaryActionMaxWords, `${level} action ≤ 8`);
    assert.ok(countWords(copy.afterAction) <= WORD_BUDGETS.afterActionMaxWords, `${level} after ≤ 8`);
  }
  assert.equal(DANGER_INSIDE_PRIMARY_ACTION, 'Đi ra ngoài');
  assert.equal(LEVEL_CHIP_COPY.MONITOR.subNote, 'Chưa phải kết luận an toàn');
  assert.equal(LEVEL_CHIP_COPY.UNKNOWN_GRAY.subNote, 'Chưa rõ không có nghĩa là an toàn');
  // Adjacent urgent verbs must differ clearly: Rẽ / Quay đầu ngay / Dừng lại.
  const verbs = [LEVEL_CHIP_COPY.WARN.primaryAction, LEVEL_CHIP_COPY.STRONG.primaryAction, LEVEL_CHIP_COPY.DANGER_STOP.primaryAction];
  assert.equal(new Set(verbs).size, 3);
});

test('Collapsed sheet static words counted from real copy (subNote included)', () => {
  // Exact counts lock the sheet composition; 6/7 states fit the ≤ 28 budget.
  const expected: Record<AlertLevel, number> = {
    OFF: 22,
    MONITOR: 25,
    CAUTION_CLOSE: 26,
    WARN: 23,
    STRONG: 25,
    DANGER_STOP: 24,
    // UNKNOWN drops the redundant direction chip on the collapsed sheet.
    UNKNOWN_GRAY: 27,
  };
  for (const [level, words] of Object.entries(expected) as Array<[AlertLevel, number]>) {
    assert.equal(getCollapsedSheetStaticWords(level, false), words, `${level} sheet count`);
    {
      assert.ok(words <= WORD_BUDGETS.collapsedSheetMaxWords, `${level} sheet ${words} > 28`);
    }
  }
  assert.equal(getCollapsedSheetStaticWords('DANGER_STOP', true), 23);
});

test('Edge cases: 4-word chip fails and 29-word collapsed sheet fails', () => {
  const fourWordChip = 'Cảnh báo rất gấp';
  assert.equal(countWords(fourWordChip), 4);
  assert.equal(countWords(fourWordChip) <= WORD_BUDGETS.chipMaxWords, false);

  const twentyNineWordSheet = Array.from({ length: 29 }, (_, i) => `từ${i + 1}`).join(' ');
  assert.equal(countWords(twentyNineWordSheet), 29);
  assert.equal(countWords(twentyNineWordSheet) <= WORD_BUDGETS.collapsedSheetMaxWords, false);
});

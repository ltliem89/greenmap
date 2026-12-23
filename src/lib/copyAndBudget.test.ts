import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORD_BUDGETS,
  auditWordBudgets,
  countWords,
  COMPACT_BANNER_TEXT,
  LANDMARK_CHIP_STANDARD,
  SOURCE_CHIPS,
} from './copyAndBudget';

test('Every student-facing surface passes locked word budgets', () => {
  const rows = auditWordBudgets();
  assert.ok(rows.length >= 4);
  assert.deepEqual(rows.filter((r) => !r.ok), []);
});

test('Banner is the locked verbatim string (budget exception, never shortened)', () => {
  assert.equal(COMPACT_BANNER_TEXT, 'MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT');
});

test('Source/landmark chips stay within chip budget', () => {
  for (const chip of [SOURCE_CHIPS.simZone.label, SOURCE_CHIPS.unverified.label, LANDMARK_CHIP_STANDARD]) {
    assert.ok(countWords(chip) <= WORD_BUDGETS.chipMaxWords, chip);
  }
});

test('Edge case: 4-word chip fails chip budget', () => {
  assert.equal(countWords('Cảnh báo rất gấp'), 4);
  assert.equal(countWords('Cảnh báo rất gấp') <= WORD_BUDGETS.chipMaxWords, false);
});

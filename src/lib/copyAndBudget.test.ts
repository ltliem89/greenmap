import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORD_BUDGETS,
  auditWordBudgets,
  countWords,
  COMPACT_BANNER_TEXT,
} from './copyAndBudget';

test('Every student-facing surface passes locked word budgets', () => {
  const rows = auditWordBudgets();
  assert.ok(rows.length > 20, 'expected full audit table');
  const failed = rows.filter((r) => !r.ok);
  assert.deepEqual(
    failed,
    [],
    `Word budget exceeded:\n${failed.map((f) => `  - ${f.surface}: ${f.words} > ${f.budget}`).join('\n')}`
  );
});

test('Banner keeps mandatory simulation warning within 8 words', () => {
  assert.ok(COMPACT_BANNER_TEXT.includes('MÔ PHỎNG'));
  assert.ok(COMPACT_BANNER_TEXT.includes('KHÔNG PHẢI CẢNH BÁO THẬT'));
  assert.ok(countWords(COMPACT_BANNER_TEXT) <= WORD_BUDGETS.bannerMaxWords);
});

test('Edge cases: 4-word chip fails and 29-word collapsed sheet fails', () => {
  const fourWordChip = 'Cảnh báo rất gấp';
  assert.equal(countWords(fourWordChip), 4);
  assert.equal(countWords(fourWordChip) <= WORD_BUDGETS.chipMaxWords, false);

  const twentyNineWordSheet = Array.from({ length: 29 }, (_, i) => `từ${i + 1}`).join(' ');
  assert.equal(countWords(twentyNineWordSheet), 29);
  assert.equal(countWords(twentyNineWordSheet) <= WORD_BUDGETS.collapsedSheetMaxWords, false);
});

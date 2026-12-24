import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SELF_CHECK_SCORE_LABEL } from '../game/scoreLabel';
import { scanForbiddenCopy } from './forbiddenCopy';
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

test('Score label says self-check/self-practice, no ranking, not an official grade', () => {
  for (const phrase of [
    'Điểm, sao, huy hiệu',
    'tự kiểm tra',
    'tự luyện',
    'không xếp hạng',
    'không phải điểm chính thức',
  ]) {
    assert.ok(SELF_CHECK_SCORE_LABEL.includes(phrase), `label missing "${phrase}"`);
  }
  assert.deepEqual(
    scanForbiddenCopy([{ source: 'SELF_CHECK_SCORE_LABEL', text: SELF_CHECK_SCORE_LABEL }]),
    [],
  );
});

test('Lesson hub and result screen both render the shared score label', () => {
  for (const rel of ['../game/components/LessonHub.tsx', '../game/components/GameShell.tsx']) {
    const source = readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
    assert.ok(
      source.includes('<p className="gm-game-score-label">{SELF_CHECK_SCORE_LABEL}</p>'),
      `${rel} must render SELF_CHECK_SCORE_LABEL in the score-label element`,
    );
  }
});

test('Edge case: 4-word chip fails chip budget', () => {
  assert.equal(countWords('Cảnh báo rất gấp'), 4);
  assert.equal(countWords('Cảnh báo rất gấp') <= WORD_BUDGETS.chipMaxWords, false);
});

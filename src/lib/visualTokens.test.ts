import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FAMILY_CARD_STYLE,
  RING_TOKENS,
  STUDENT_DOT_HEX,
  VISUAL_TOKENS,
  contrastRatio,
} from './visualTokens';

const ALL_LEVELS = Object.keys(VISUAL_TOKENS) as Array<keyof typeof VISUAL_TOKENS>;

test('Every visual token level has unique glyph and WCAG >= 4.5:1 text contrast', () => {
  const glyphs = new Set<string>();
  for (const level of ALL_LEVELS) {
    const t = VISUAL_TOKENS[level];
    assert.ok(!glyphs.has(t.glyph), `Duplicate glyph for ${level}: ${t.glyph}`);
    glyphs.add(t.glyph);

    const surfaceRatio = contrastRatio(t.textHex, t.surfaceHex);
    assert.ok(
      surfaceRatio >= 4.5,
      `${level} surface contrast ${surfaceRatio.toFixed(2)} < 4.5 (${t.textHex} on ${t.surfaceHex})`
    );

    const actionRatio = contrastRatio(t.actionTextHex, t.actionBgHex);
    assert.ok(
      actionRatio >= 4.5,
      `${level} action contrast ${actionRatio.toFixed(2)} < 4.5 (${t.actionTextHex} on ${t.actionBgHex})`
    );
  }
});

test('Family card styles are distinct and accessible for WARN, STRONG, DANGER_STOP', () => {
  const keys = ['WARN', 'STRONG', 'DANGER_STOP'] as const;
  const bgs = new Set(keys.map((k) => FAMILY_CARD_STYLE[k].bg));
  assert.equal(bgs.size, 3, 'WARN, STRONG, DANGER_STOP family cards must have distinct backgrounds');
  for (const k of keys) {
    const s = FAMILY_CARD_STYLE[k];
    assert.ok(contrastRatio(s.text, s.bg) >= 4.5, `Family card ${k} contrast too low`);
  }
});

test('Map rings include 500 m, 1 km, 2 km and student dot stays fixed blue', () => {
  assert.equal(RING_TOKENS.danger500M.extraM, 500);
  assert.equal(RING_TOKENS.strong1000M.extraM, 1000);
  assert.equal(RING_TOKENS.warn2000M.extraM, 2000);
  assert.equal(STUDENT_DOT_HEX, '#1d4ed8');
});

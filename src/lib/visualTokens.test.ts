import test from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio, relativeLuminance } from './visualTokens';

test('Contrast helpers: black on white is 21:1, same color is 1:1', () => {
  assert.ok(Math.abs(contrastRatio('#000000', '#ffffff') - 21) < 0.01);
  assert.ok(Math.abs(contrastRatio('#991b1b', '#991b1b') - 1) < 0.001);
  assert.ok(relativeLuminance('#ffffff') > relativeLuminance('#000000'));
});

test('Zone label text meets WCAG >= 4.5:1 on white', () => {
  assert.ok(contrastRatio('#7f1d1d', '#ffffff') >= 4.5);
  assert.ok(contrastRatio('#1e293b', '#ffffff') >= 4.5);
});

import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { scanForbiddenCopy } from './forbiddenCopy';
import { COMPACT_BANNER_TEXT, SOURCE_CHIPS } from './copyAndBudget';
import { GREENMAP_DATASET, LOCAL_ASSIGNMENTS, SAFE_LANDMARKS } from '../data/greenmapData';
import { IMAGE_MANIFEST } from '../data/imageManifest';

function collectActiveCopy(): Array<{ source: string; text: string }> {
  const entries: Array<{ source: string; text: string }> = [
    { source: 'COMPACT_BANNER_TEXT', text: COMPACT_BANNER_TEXT },
  ];

  for (const z of GREENMAP_DATASET.riskZones) {
    entries.push({ source: `riskZone.${z.id}`, text: `${z.name} ${z.description} ${z.action}` });
  }
  for (const lm of SAFE_LANDMARKS) {
    entries.push({ source: `landmark.${lm.id}`, text: `${lm.name} ${lm.roleNote}` });
  }
  for (const a of LOCAL_ASSIGNMENTS) {
    entries.push({ source: `assignment.${a.id}`, text: `${a.title} ${a.summary} ${a.realEventNote}` });
    for (const q of a.questions) {
      entries.push({ source: `q.${q.id}.prompt`, text: `${q.prompt} ${q.whyPrompt} ${q.explanation}` });
      for (const o of q.visualOptions) entries.push({ source: `q.${q.id}.opt`, text: `${o.label} ${o.costTag}` });
      for (const w of q.whyOptions) entries.push({ source: `q.${q.id}.why`, text: w });
      if (q.whyExplain) entries.push({ source: `q.${q.id}.whyExplain`, text: q.whyExplain });
      if (q.doNow) entries.push({ source: `q.${q.id}.doNow`, text: q.doNow });
    }
  }
  for (const img of IMAGE_MANIFEST) {
    entries.push({ source: `manifest.${img.id}`, text: `${img.caption} ${img.alt}` });
  }
  // Raw source of the banner/family/rain components + index.html, so JSX
  // strings cannot hide from the gate.
  for (const rel of [
    '../components/SafetyBanner.tsx',
    '../components/RainAlertBanner.tsx',
    '../../index.html',
  ]) {
    entries.push({ source: rel, text: readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8') });
  }
  return entries;
}

test('Active student-facing copy contains zero forbidden affirmative claims', () => {
  const violations = scanForbiddenCopy(collectActiveCopy());
  assert.deepEqual(
    violations,
    [],
    `Forbidden copy found:\n${violations.map((v) => `  - [${v.source}] ${v.rule}: "${v.snippet}"`).join('\n')}`
  );
});

test('Forbidden copy gate catches injected "điểm trú an toàn" and passes after removal', () => {
  const bad = scanForbiddenCopy([{ source: 'inject', text: 'Hãy tới điểm trú an toàn gần nhất.' }]);
  assert.ok(bad.length >= 1, 'Expected injected forbidden phrase to fail');

  const fixed = scanForbiddenCopy([{ source: 'inject', text: 'Hãy tới điểm tập kết minh họa (chưa kiểm chứng).' }]);
  assert.deepEqual(fixed, [], 'Expected clean replacement to pass');
});

test('Gate flags every banned phrase, even inside a negated sentence', () => {
  for (const phrase of [
    'điểm trú an toàn',
    'điểm an toàn',
    'nơi an toàn',
    'tuyến an toàn',
    'an toàn tuyệt đối',
    'đã gửi',
    'đã báo gia đình',
  ]) {
    const plain = scanForbiddenCopy([{ source: 'inject', text: `Hãy tới ${phrase} ngay.` }]);
    assert.ok(plain.length >= 1, `expected "${phrase}" to fail`);
    const negated = scanForbiddenCopy([{ source: 'inject', text: `Không khẳng định đây là ${phrase}.` }]);
    assert.ok(negated.length >= 1, `expected negated "${phrase}" to still fail`);
  }
});

test('Gate checks "an toàn" per occurrence, not per string', () => {
  // One allowed negation must not whitewash a second affirmative claim.
  const mixed = scanForbiddenCopy([
    { source: 'inject', text: 'Chưa phải kết luận an toàn. Khu này an toàn, cứ đi.' },
  ]);
  assert.ok(mixed.length >= 1, 'expected second affirmative "an toàn" to fail');
  const clean = scanForbiddenCopy([
    { source: 'inject', text: 'Chưa rõ không có nghĩa là an toàn.' },
  ]);
  assert.deepEqual(clean, []);
});

test('Gate allows only the mandatory "không phải cảnh báo thật" negation', () => {
  assert.deepEqual(
    scanForbiddenCopy([{ source: 'banner', text: 'MÔ PHỎNG HỌC TẬP — KHÔNG PHẢI CẢNH BÁO THẬT' }]),
    []
  );
  assert.ok(
    scanForbiddenCopy([{ source: 'inject', text: 'Đây là cảnh báo thật, chạy ngay.' }]).length >= 1
  );
});

test('Gate flags student-screen jargon', () => {
  for (const jargon of ['opt-in', 'cooldown', 'fail-closed', 'độ tươi', 'bảo vệ chuyến đi', 'sai số']) {
    assert.ok(
      scanForbiddenCopy([{ source: 'inject', text: `Trạng thái ${jargon} hiện tại.` }]).length >= 1,
      `expected jargon "${jargon}" to fail`
    );
  }
});

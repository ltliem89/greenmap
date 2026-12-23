import test from 'node:test';
import assert from 'node:assert/strict';
import { scanForbiddenCopy } from './forbiddenCopy';
import { COMPACT_BANNER_TEXT, DIRECTION_CHIPS, FAMILY_CHIPS, LEVEL_CHIP_COPY, SENSOR_CHIPS, SOURCE_CHIPS } from './copyAndBudget';
import { ALERT_BANNER, LEVEL_COPY } from './alertEngine';
import { GREENMAP_DATASET, LOCAL_ASSIGNMENTS, SAFE_LANDMARKS } from '../data/greenmapData';
import { IMAGE_MANIFEST } from '../data/imageManifest';

function collectActiveCopy(): Array<{ source: string; text: string }> {
  const entries: Array<{ source: string; text: string }> = [
    { source: 'COMPACT_BANNER_TEXT', text: COMPACT_BANNER_TEXT },
    { source: 'ALERT_BANNER', text: ALERT_BANNER },
  ];

  for (const [k, v] of Object.entries(LEVEL_CHIP_COPY)) {
    entries.push({ source: `LEVEL_CHIP_COPY.${k}.chip`, text: v.chip });
    entries.push({ source: `LEVEL_CHIP_COPY.${k}.primaryAction`, text: v.primaryAction });
    entries.push({ source: `LEVEL_CHIP_COPY.${k}.afterAction`, text: v.afterAction });
    entries.push({ source: `LEVEL_CHIP_COPY.${k}.subNote`, text: v.subNote });
    entries.push({ source: `LEVEL_CHIP_COPY.${k}.fullExplain`, text: v.fullExplain });
  }
  for (const [k, v] of Object.entries(LEVEL_COPY)) {
    entries.push({ source: `LEVEL_COPY.${k}.title`, text: v.title });
    entries.push({ source: `LEVEL_COPY.${k}.nextAction`, text: v.nextAction });
  }
  for (const [k, v] of Object.entries(DIRECTION_CHIPS)) {
    entries.push({ source: `DIRECTION_CHIPS.${k}`, text: `${v.label} ${v.explain}` });
  }
  for (const [k, v] of Object.entries({ ...SOURCE_CHIPS, ...SENSOR_CHIPS, ...FAMILY_CHIPS })) {
    entries.push({ source: `CHIPS.${k}`, text: `${v.label} ${v.explain}` });
  }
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

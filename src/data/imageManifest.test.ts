import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IMAGE_MANIFEST, IMAGE_MANIFEST_BY_ID } from './imageManifest';
import { LOCAL_ASSIGNMENTS } from './greenmapData';

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const readRepo = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

const CHOICE_KINDS = [
  'shelter_photo',
  'danger_photo',
  'green_photo',
  'bypass_road',
  'wait_under_eave',
  'check_crack',
  'split_group',
  'report_adult',
  'streetlamp_rain',
  'gray_phone',
  'call_family',
  'first_aid',
  'turn_off_app',
  'monitor_official',
] as const;

test('Manifest scope is exactly 33 entries: 12 scene + 7 sit + 14 choice, unique ids', () => {
  assert.equal(IMAGE_MANIFEST.length, 33);
  assert.equal(new Set(IMAGE_MANIFEST.map((e) => e.id)).size, 33);
  assert.equal(IMAGE_MANIFEST.filter((e) => e.id.startsWith('scene-')).length, 12);
  assert.equal(IMAGE_MANIFEST.filter((e) => e.id.startsWith('sit-')).length, 7);
  assert.equal(IMAGE_MANIFEST.filter((e) => e.id.startsWith('choice-')).length, 14);
});

test('Every entry has a real path, factual source/license, and word-budgeted caption/alt', () => {
  for (const entry of IMAGE_MANIFEST) {
    assert.ok(entry.path, `${entry.id}: missing path`);
    assert.ok(
      fs.existsSync(path.resolve(process.cwd(), entry.path)),
      `${entry.id}: path ${entry.path} does not exist`
    );
    assert.equal(entry.kind, 'minh-hoa', entry.id);
    assert.equal(entry.source, 'Minh họa vector vẽ trong mã GreenMap', entry.id);
    assert.equal(entry.license, 'Chưa ghi quyền trong repo', entry.id);
    assert.ok(entry.caption.startsWith('Minh họa'), `${entry.id}: caption must start with "Minh họa"`);
    assert.ok(countWords(entry.caption) <= 18, `${entry.id}: caption ${countWords(entry.caption)}w > 18`);
    assert.ok(countWords(entry.alt) <= 20, `${entry.id}: alt ${countWords(entry.alt)}w > 20`);
    assert.ok(entry.usedIn.length >= 1, `${entry.id}: usedIn empty`);
  }
});

test('Scene entries point at SituationArt and every scene id is drawn there', () => {
  const art = readRepo('src/components/SituationArt.tsx');
  for (const entry of IMAGE_MANIFEST.filter((e) => e.id.startsWith('scene-'))) {
    assert.equal(entry.path, 'src/components/SituationArt.tsx', entry.id);
    assert.ok(art.includes(`case '${entry.id}':`), `${entry.id}: no case in SituationArt.tsx`);
  }
});

test('Sit entries usedIn matches real SituationStrip item ids', () => {
  const strip = readRepo('src/components/SituationStrip.tsx');
  for (const entry of IMAGE_MANIFEST.filter((e) => e.id.startsWith('sit-'))) {
    assert.equal(entry.path, 'src/components/SituationStrip.tsx', entry.id);
    assert.equal(entry.usedIn.length, 1, entry.id);
    const itemId = entry.usedIn[0].replace('SituationStrip:', '');
    assert.notEqual(itemId, entry.usedIn[0], `${entry.id}: usedIn must be SituationStrip:<itemId>`);
    assert.ok(strip.includes(`id: '${itemId}',`), `${entry.id}: SituationStrip has no item '${itemId}'`);
  }
});

test('Choice entries cover all 14 artKinds with neutral caption/alt that do not leak the answer', () => {
  const art = readRepo('src/components/ScenarioChoiceArt.tsx');
  const leak = /đúng|sai|an toàn|nên |không nên|nguy hiểm|rủi ro|khuyên/i;
  for (const kind of CHOICE_KINDS) {
    const id = `choice-${kind.replaceAll('_', '-')}`;
    const entry = IMAGE_MANIFEST_BY_ID[id];
    assert.ok(entry, `${id}: missing from manifest`);
    assert.equal(entry.path, 'src/components/ScenarioChoiceArt.tsx', id);
    assert.deepEqual(entry.usedIn, [`ScenarioChoiceArt:${kind}`], id);
    assert.ok(entry.caption.startsWith('Minh họa vector'), `${id}: caption must start "Minh họa vector"`);
    assert.ok(entry.alt.startsWith('Minh họa vector'), `${id}: alt must start "Minh họa vector"`);
    assert.ok(!leak.test(`${entry.caption} ${entry.alt}`), `${id}: caption/alt leaks answer wording`);
    assert.ok(art.includes(`case '${kind}':`), `${kind}: no case in ScenarioChoiceArt.tsx`);
  }
});

test('ScenarioChoiceArt renders figure/figcaption + manifest alt; RiskZoneList caption carries source', () => {
  const choice = readRepo('src/components/ScenarioChoiceArt.tsx');
  assert.ok(choice.includes('IMAGE_MANIFEST_BY_ID'), 'ScenarioChoiceArt must read the manifest');
  assert.ok(choice.includes('<figure'), 'ScenarioChoiceArt must render <figure>');
  assert.ok(choice.includes('<figcaption'), 'ScenarioChoiceArt must render <figcaption>');
  assert.ok(choice.includes('meta?.alt'), 'ScenarioChoiceArt aria-label must come from manifest alt');
  assert.ok(choice.includes('meta.caption'), 'ScenarioChoiceArt figcaption must come from manifest caption');

  const list = readRepo('src/components/RiskZoneList.tsx');
  assert.ok(list.includes('sceneMeta.caption'), 'RiskZoneList figcaption must show manifest caption');
  assert.ok(list.includes('sceneMeta.source'), 'RiskZoneList figcaption must show manifest source');
});

test('An Giang hazard stays riverbank in flood season, explicitly not saltwater intrusion', () => {
  const ag = IMAGE_MANIFEST.filter((e) => e.province === 'an-giang');
  assert.ok(ag.length >= 4, `expected >= 4 An Giang entries, got ${ag.length}`);
  for (const entry of ag) {
    assert.ok(
      entry.hazard === 'bo-song' || entry.hazard === 'du-lieu',
      `${entry.id}: unexpected hazard ${entry.hazard}`
    );
    assert.ok(
      entry.situation.includes('không phải xâm nhập mặn'),
      `${entry.id}: situation must state it is not saltwater intrusion`
    );
  }
  const prov = IMAGE_MANIFEST_BY_ID['scene-prov-ag'];
  assert.ok(prov.caption.includes('bờ sông mùa nước'), 'scene-prov-ag caption must keep riverbank/flood-season');
  assert.ok(prov.caption.includes('không phải xâm nhập mặn'), 'scene-prov-ag caption must negate saltwater intrusion');
});

test('IMAGE-SOURCES states the 33-entry scope and the outside-manifest groups', () => {
  const doc = readRepo('IMAGE-SOURCES.md');
  for (const needle of [
    '33 mục',
    'Minh họa vector vẽ trong mã GreenMap',
    'Chưa ghi quyền trong repo',
    'GreenMapLogo.tsx',
    'VietnamAtlasSvg.tsx',
    'chưa rõ quyền',
    '© OpenStreetMap contributors',
    'không phải xâm nhập mặn',
  ]) {
    assert.ok(doc.includes(needle), `IMAGE-SOURCES.md missing: ${needle}`);
  }
});

test('Pre-check scene art carries no arrow/X/setback/route-dot answer markers', () => {
  const art = readRepo('src/components/SituationArt.tsx');
  // Red marker stroke was used for the X on the wrong route and the
  // dashed setback lines marking the safe side; both are gone.
  assert.ok(!art.includes('#991b1b'), 'SituationArt must not draw red X/setback markers');
  assert.ok(!/arrow/i.test(art.replace(/no arrows[^.]*\./, '')), 'SituationArt must not draw answer arrows');
  for (const entry of IMAGE_MANIFEST.filter((e) => e.id.startsWith('scene-'))) {
    assert.ok(!/mũi tên|dấu X|rẽ sang|đứng xa|đứng sâu/.test(`${entry.caption} ${entry.alt}`),
      `${entry.id}: caption/alt must not point at the correct position`);
  }
});

test('Province-specific choice art is declared with its real province × hazard', () => {
  const danger = IMAGE_MANIFEST_BY_ID['choice-danger-photo'];
  assert.equal(danger.province, 'lang-son');
  assert.equal(danger.hazard, 'sat-lo');
  const wait = IMAGE_MANIFEST_BY_ID['choice-wait-under-eave'];
  assert.equal(wait.province, 'lang-son');
  assert.equal(wait.hazard, 'sat-lo');
  const lamp = IMAGE_MANIFEST_BY_ID['choice-streetlamp-rain'];
  assert.equal(lamp.province, 'can-tho');
  assert.equal(lamp.hazard, 'ngap-trieu');
});

// Mapping gate: artKind assignment lives in greenmapData.ts. Mountain
// rockfall art (danger_photo/wait_under_eave) must never illustrate
// An Giang riverbank or Can Tho tidal-flood options, the streetlamp
// stays in Can Tho, and wait_under_eave — drawn as a person standing
// far from the slope — must never be attached to a wrong action where
// it would look safe. No question repeats an artKind.
test('Choice art mapping respects province × hazard and wait_under_eave is correct-only', () => {
  const restricted: Record<string, string> = {
    danger_photo: 'lang-son',
    wait_under_eave: 'lang-son',
    streetlamp_rain: 'can-tho',
  };
  for (const assignment of LOCAL_ASSIGNMENTS) {
    for (const q of assignment.questions) {
      const kinds = q.visualOptions.map((o) => o.artKind);
      assert.equal(new Set(kinds).size, kinds.length, `${q.id}: duplicate artKind in one question`);
      q.visualOptions.forEach((opt, i) => {
        const only = restricted[opt.artKind];
        if (only) {
          assert.equal(assignment.provinceId, only,
            `${q.id}: ${opt.artKind} drawn for ${only} used in ${assignment.provinceId}`);
        }
        if (opt.artKind === 'wait_under_eave') {
          assert.equal(i, q.correctIndex,
            `${q.id}: wait_under_eave (person far from slope) attached to a wrong action`);
        }
      });
    }
  }
});

// Balance gate: 12 correct vs 36 wrong slots over 14 kinds cannot give
// every kind a correct use, and some kinds inherently depict only a
// wrong action (danger/split/streetlamp/turn_off) or only a correct
// one (wait/first_aid) without new art variants. Those stay rare
// (<=3 wrong uses, exactly 1 correct use) so the picture alone is a
// weak signal; every other kind must appear on both sides with a
// correct share between 15% and 60% (base rate is 25%).
test('Choice artKind correct/wrong balance is not extreme where semantics allow', () => {
  const wrongOnly = new Set(['danger_photo', 'split_group', 'streetlamp_rain', 'turn_off_app']);
  const correctOnly = new Set(['wait_under_eave', 'first_aid']);
  const stats = new Map<string, { correct: number; wrong: number }>();
  for (const assignment of LOCAL_ASSIGNMENTS) {
    for (const q of assignment.questions) {
      q.visualOptions.forEach((opt, i) => {
        const st = stats.get(opt.artKind) ?? { correct: 0, wrong: 0 };
        if (i === q.correctIndex) st.correct += 1; else st.wrong += 1;
        stats.set(opt.artKind, st);
      });
    }
  }
  assert.equal(stats.size, CHOICE_KINDS.length, 'every artKind should be used at least once');
  for (const kind of CHOICE_KINDS) {
    const st = stats.get(kind)!;
    const total = st.correct + st.wrong;
    if (wrongOnly.has(kind)) {
      assert.equal(st.correct, 0, `${kind}: expected wrong-only until a variant exists`);
      assert.ok(total <= 3, `${kind}: wrong-only kind used ${total} times (>3) leaks the answer`);
    } else if (correctOnly.has(kind)) {
      assert.equal(st.wrong, 0, `${kind}: expected correct-only until a variant exists`);
      assert.equal(total, 1, `${kind}: correct-only kind used ${total} times (!=1) leaks the answer`);
    } else {
      assert.ok(st.correct >= 1 && st.wrong >= 1,
        `${kind}: must appear both correct (${st.correct}) and wrong (${st.wrong})`);
      const share = st.correct / total;
      assert.ok(share >= 0.15 && share <= 0.6,
        `${kind}: correct share ${(share * 100).toFixed(0)}% (${st.correct}/${total}) is extreme`);
    }
  }
});

import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IMAGE_MANIFEST, IMAGE_MANIFEST_BY_ID } from './imageManifest';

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

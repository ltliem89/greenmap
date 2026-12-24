import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME_LESSONS, lessonById, lessonsByProvince } from './gameData';
import type { GameLesson } from './gameTypes';

// Kiểm dữ liệu 10 bài theo hợp đồng: phân bổ 3/3/4 theo tỉnh, cấu trúc đủ,
// không chữ cấm khẳng định tuyệt đối/cảnh báo thật (P0-02).

const FORBIDDEN = ['an toàn tuyệt đối', 'cảnh báo thật', 'đường an toàn', 'vùng an toàn', 'đã báo thật', 'sơ tán theo game'];

function byProvince(provinceId: string): GameLesson[] {
  const source = lessonsByProvince as unknown;
  if (typeof source === 'function') {
    return (source as (id: string) => GameLesson[])(provinceId) ?? [];
  }
  if (source && typeof source === 'object') {
    return (source as Record<string, GameLesson[]>)[provinceId] ?? [];
  }
  return [];
}

function byId(id: string): GameLesson | undefined {
  const source = lessonById as unknown;
  if (typeof source === 'function') {
    return (source as (lessonId: string) => GameLesson | undefined)(id);
  }
  if (source && typeof source === 'object') {
    return (source as Record<string, GameLesson>)[id];
  }
  return undefined;
}

test('exactly 10 lessons, unique ids, province split 3/3/4', () => {
  assert.equal(GAME_LESSONS.length, 10);
  const ids = GAME_LESSONS.map((l) => l.id);
  assert.equal(new Set(ids).size, 10, `duplicate lesson ids: ${ids.join(',')}`);

  const counts = new Map<string, number>();
  for (const lesson of GAME_LESSONS) {
    counts.set(lesson.provinceId, (counts.get(lesson.provinceId) ?? 0) + 1);
  }
  assert.equal(counts.size, 3, `expected 3 provinces, got ${[...counts.keys()].join(',')}`);
  assert.deepEqual(
    [...counts.values()].sort((a, b) => a - b),
    [3, 3, 4],
    `province split must be 3/3/4, got ${JSON.stringify([...counts.entries()])}`
  );

  // lessonsByProvince / lessonById khớp với GAME_LESSONS.
  for (const [provinceId, count] of counts) {
    const list = byProvince(provinceId);
    assert.equal(list.length, count, `lessonsByProvince(${provinceId})`);
    assert.ok(list.every((l) => l.provinceId === provinceId));
  }
  for (const lesson of GAME_LESSONS) {
    assert.equal(byId(lesson.id)?.id, lesson.id, `lessonById(${lesson.id})`);
  }
});

test('each lesson: 6 hotspots with 3 signals (ct-xam-nhap-man: 2), 3+3 options with valid correct id, duration 3-5', () => {
  for (const lesson of GAME_LESSONS) {
    assert.equal(lesson.hotspots.length, 6, `${lesson.id}: hotspots`);
    // ct-xam-nhap-man chỉ có 2 dấu hiệu mặn thật: dòng chảy ngược do
    // triều không chứng minh mặn nên là điểm nhiễu (0.3.8); engine
    // chuẩn hóa điểm dấu hiệu theo tổng signal nên trần 20 vẫn đạt.
    assert.equal(
      lesson.hotspots.filter((h) => h.isSignal).length,
      lesson.id === 'ct-xam-nhap-man' ? 2 : 3,
      `${lesson.id}: signal hotspot count`
    );
    assert.equal(
      new Set(lesson.hotspots.map((h) => h.id)).size,
      6,
      `${lesson.id}: hotspot ids unique`
    );
    for (const h of lesson.hotspots) {
      assert.ok(h.x >= 0 && h.x <= 100 && h.y >= 0 && h.y <= 100, `${lesson.id}/${h.id} coords`);
      assert.ok(h.label.trim().length > 0, `${lesson.id}/${h.id} label`);
    }

    for (const [name, question] of [
      ['predict', lesson.predict],
      ['actionMission', lesson.actionMission],
    ] as const) {
      assert.equal(question.options.length, 3, `${lesson.id}: ${name} options`);
      assert.ok(
        question.options.some((o) => o.id === question.correctOptionId),
        `${lesson.id}: ${name}.correctOptionId must be one of options`
      );
      assert.ok(question.prompt.trim().length > 0, `${lesson.id}: ${name} prompt`);
      assert.ok(question.why.trim().length > 0, `${lesson.id}: ${name} why`);
    }

    assert.ok(
      lesson.durationMin >= 3 && lesson.durationMin <= 5,
      `${lesson.id}: durationMin ${lesson.durationMin} outside 3-5`
    );
    assert.ok(lesson.title.trim() && lesson.lessonTitle.trim(), `${lesson.id}: titles`);
    assert.ok(lesson.intro.trim() && lesson.watchFor.trim(), `${lesson.id}: intro/watchFor`);
    assert.ok(lesson.learningObjectives.length >= 2, `${lesson.id}: learningObjectives`);
    assert.ok(lesson.badgeTitle.trim(), `${lesson.id}: badgeTitle`);
    assert.ok(lesson.explain.objectiveCauses.length >= 1, `${lesson.id}: objectiveCauses`);
    assert.ok(lesson.explain.subjectiveCauses.length >= 1, `${lesson.id}: subjectiveCauses`);
    assert.ok(lesson.explain.safetyActions.length >= 1, `${lesson.id}: safetyActions`);
    assert.ok(lesson.explain.simulationLimit.trim(), `${lesson.id}: simulationLimit`);
    assert.ok(lesson.sources.length >= 1, `${lesson.id}: at least 1 source`);
  }
});

test('10 distinct mechanic kinds, each with prompt/hint/consequences and mode payload', () => {
  const kinds = GAME_LESSONS.map((l) => l.mechanic.kind);
  assert.equal(new Set(kinds).size, 10, `mechanic kinds must be 10 distinct: ${kinds.join(',')}`);

  for (const lesson of GAME_LESSONS) {
    const m = lesson.mechanic;
    assert.ok(m.prompt.trim() && m.hint.trim(), `${lesson.id}: mechanic prompt/hint`);
    for (const key of ['consequenceGood', 'consequenceMid', 'consequenceBad'] as const) {
      assert.ok(m[key]?.trim(), `${lesson.id}: mechanic.${key}`);
    }
    if (m.mode === 'choice') {
      assert.ok((m.choices?.length ?? 0) >= 2, `${lesson.id}: choices`);
      for (const c of m.choices ?? []) {
        assert.ok(c.quality >= 0 && c.quality <= 1, `${lesson.id}/${c.id} quality 0..1`);
      }
    } else if (m.mode === 'sliders') {
      assert.ok((m.sliders?.length ?? 0) >= 1, `${lesson.id}: sliders`);
      for (const s of m.sliders ?? []) {
        assert.ok(m.idealRanges?.[s.id], `${lesson.id}/${s.id} idealRange`);
      }
    } else if (m.mode === 'allocation') {
      assert.ok((m.allocations?.length ?? 0) >= 2, `${lesson.id}: allocations`);
      assert.ok((m.budget ?? 0) > 0, `${lesson.id}: budget > 0`);
      for (const a of m.allocations ?? []) {
        assert.ok(
          typeof m.idealAllocations?.[a.id] === 'number',
          `${lesson.id}/${a.id} idealAllocation`
        );
      }
    } else if (m.mode === 'placement') {
      assert.ok((m.placements?.length ?? 0) >= 2, `${lesson.id}: placements`);
      assert.ok((m.maxPlacements ?? 0) >= 1, `${lesson.id}: maxPlacements`);
      for (const p of m.placements ?? []) {
        assert.ok(p.quality >= 0 && p.quality <= 1, `${lesson.id}/${p.id} quality 0..1`);
      }
    } else {
      assert.fail(`${lesson.id}: unknown mechanic mode ${String(m.mode)}`);
    }
  }
});

test('no forbidden absolute-safety / real-warning copy in lesson data (P0-02)', () => {
  for (const lesson of GAME_LESSONS) {
    const json = JSON.stringify(lesson).toLowerCase();
    for (const phrase of FORBIDDEN) {
      assert.ok(!json.includes(phrase), `${lesson.id}: forbidden copy "${phrase}"`);
    }
  }
});

test('subregion context and science distinctions from independent review (0.3.1)', () => {
  const required: Record<string, string[]> = {
    'ls-mua-lu': ['lũ quét', 'ngập úng'],
    'ls-sat-lo': ['không lại gần đo', 'đa yếu tố'],
    'ls-bang-gia': ['không phải muối', 'than trong phòng kín'],
    'ct-ngap-do-thi': ['trung tâm cũ', '01/7/2025', 'không chống được điện'],
    'ct-sat-bo-song': ['trung tâm cũ', '01/7/2025', 'không gán một nguyên nhân duy nhất'],
    'ct-xam-nhap-man': ['Sóc Trăng cũ', 'mặn trong kênh', 'không phải ngưỡng an toàn chung'],
    'ag-sat-bo-bien': ['Kiên Giang cũ', 'không phải toàn tỉnh'],
    'ag-sut-lun': ['Kiên Giang cũ', 'không làm mặt đất nâng lại'],
    'ag-han-man': ['Kiên Giang cũ', 'hạn khí tượng', 'hạn thủy văn'],
    'ag-ngap-trieu-mua': ['Tứ giác Long Xuyên', 'không cộng tuyến tính', 'không phải ngưỡng ngập'],
  };
  for (const lesson of GAME_LESSONS) {
    const json = JSON.stringify(lesson);
    for (const marker of required[lesson.id] ?? []) {
      assert.ok(json.includes(marker), `${lesson.id}: missing context marker "${marker}"`);
    }
    assert.ok(
      lesson.sources.every((source) => source.verified === false),
      `${lesson.id}: sources stay unverified until original links are checked`
    );
  }
});

test('hotspot y balance: signal/noise mean y differ <22 (terrain-true coords 0.3.5), coords in 8..92, min centre distance at 332px frame', () => {
  for (const lesson of GAME_LESSONS) {
    const meanY = (signal: boolean) => {
      const ys = lesson.hotspots.filter((h) => h.isSignal === signal).map((h) => h.y);
      return ys.reduce((sum, y) => sum + y, 0) / ys.length;
    };
    const diff = Math.abs(meanY(true) - meanY(false));
    assert.ok(
      diff < 22,
      `${lesson.id}: mean y signal ${meanY(true).toFixed(1)} vs noise ${meanY(false).toFixed(1)}, diff ${diff.toFixed(1)} >= 22`
    );
    for (const h of lesson.hotspots) {
      assert.ok(h.x >= 8 && h.x <= 92 && h.y >= 8 && h.y <= 92, `${lesson.id}/${h.id} outside 8..92`);
    }
    for (let i = 0; i < lesson.hotspots.length; i++) {
      for (let j = i + 1; j < lesson.hotspots.length; j++) {
        const a = lesson.hotspots[i];
        const b = lesson.hotspots[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(dist >= 12, `${lesson.id}: hotspots ${a.id}/${b.id} too close (${dist.toFixed(1)} < 12)`);
        // Khung cảnh 332px (360px màn trừ lề): tâm chạm cách nhau >= 30px.
        const distPx = Math.hypot((a.x - b.x) * 3.32, (a.y - b.y) * 1.87);
        assert.ok(distPx >= 30, `${lesson.id}: hotspots ${a.id}/${b.id} centres ${distPx.toFixed(1)}px < 30px at 332px frame`);
      }
    }
  }
});

test('no unsourced salinity threshold figure 4g/l or 4‰ in any lesson (0.3.2)', () => {
  for (const lesson of GAME_LESSONS) {
    const json = JSON.stringify(lesson);
    for (const figure of ['4g/l', '4 g/l', '4‰', '4 ‰']) {
      assert.ok(!json.includes(figure), `${lesson.id}: unsourced salinity figure "${figure}" must be removed`);
    }
  }
  const salinity = byId('ct-xam-nhap-man');
  assert.ok(salinity, 'ct-xam-nhap-man exists');
  assert.ok(
    JSON.stringify(salinity).includes('không có một ngưỡng chung'),
    'ct-xam-nhap-man: qualitative no-common-threshold wording kept'
  );
});

test('subregion cluster and placement/slider logic fixes (0.3.2)', () => {
  // Bài 10: Tứ giác Long Xuyên không gán triều cường ven biển cho nội đồng.
  const tideRain = byId('ag-ngap-trieu-mua');
  assert.ok(tideRain, 'ag-ngap-trieu-mua exists');
  const tideJson = JSON.stringify(tideRain);
  for (const marker of ['Tứ giác Long Xuyên', 'cần kiểm chứng thủy văn địa phương', 'mùa nước nổi', 'thượng nguồn sông Tiền–Hậu', 'không gán cơ chế triều ven biển cho nội đồng']) {
    assert.ok(tideJson.includes(marker), `ag-ngap-trieu-mua: missing "${marker}"`);
  }
  assert.ok(!tideJson.includes('triều cường'), 'ag-ngap-trieu-mua: must not label inland flooding as coastal triều cường');

  // AG1: bãi bồi ổn định/cao độ triều tối ưu, nơi sóng mạnh nhất chất lượng thấp.
  const coastal = byId('ag-sat-bo-bien');
  assert.ok(coastal, 'ag-sat-bo-bien exists');
  const placements = coastal.mechanic.placements ?? [];
  const stable = placements.find((pl) => pl.id === 'bai-boi-on-dinh-truoc-de' && pl.label.includes('cao độ triều'));
  const strongestWave = placements.find((pl) => pl.label.includes('sóng đánh mạnh nhất'));
  assert.ok(stable, 'ag-sat-bo-bien: stable tidal-flat placement exists');
  assert.ok(strongestWave, 'ag-sat-bo-bien: strongest-wave placement exists');
  assert.equal(stable.quality, Math.max(...placements.map((pl) => pl.quality)), 'stable flat is the optimal placement');
  assert.ok(strongestWave.quality <= 0.3, `strongest-wave unstable flat quality ${strongestWave.quality} must stay low`);
  assert.ok(strongestWave.consequence.includes('không phải vị trí tối ưu'), 'strongest-wave consequence explains why');

  // AG2: trữ nước mặt thay bơm tách khỏi bổ cập nước ngầm.
  const subsidence = byId('ag-sut-lun');
  assert.ok(subsidence, 'ag-sut-lun exists');
  const sliderLabels = (subsidence.mechanic.sliders ?? []).map((sl) => sl.label);
  assert.ok(sliderLabels.some((label) => label.includes('trữ nước mưa, nước mặt thay cho bơm ngầm')), 'ag-sut-lun: surface-storage slider label');
  assert.ok(!sliderLabels.some((label) => label.includes('bổ cập')), 'ag-sut-lun: no slider conflates storage with groundwater recharge');
  assert.ok(JSON.stringify(subsidence).includes('không đồng nhất với trữ nước trên mặt đất'), 'ag-sut-lun: storage vs recharge distinction explained');

  // LS3: tiêu chí rét hại tách khỏi hậu quả; sương muối khác băng giá.
  const frostJson = JSON.stringify(byId('ls-bang-gia'));
  assert.ok(!frostJson.includes('13°C'), 'ls-bang-gia: unverified 13°C threshold must not be shown to students');
  for (const marker of ['tinh thể băng trắng', 'lớp băng bám trên cành, mái, mặt đường']) {
    assert.ok(frostJson.includes(marker), `ls-bang-gia: missing "${marker}"`);
  }

  // CT2: cây giữ bờ ngoài thân đê/kè, không trồng trên thân đê.
  const riverbank = byId('ct-sat-bo-song');
  assert.ok(riverbank, 'ct-sat-bo-song exists');
  const riverbankJson = JSON.stringify(riverbank);
  assert.ok(riverbankJson.includes('ngoài thân đê/kè'), 'ct-sat-bo-song: trees outside dike body');
  assert.ok(!riverbankJson.includes('trồng cây giữ bờ trên đê'), 'ct-sat-bo-song: no planting on the dike');
  assert.ok(!riverbankJson.includes('cây phủ mặt đê'), 'ct-sat-bo-song: no trees covering dike surface');

  // Hedging hậu quả tốt LS2/CT2/CT3/AG2.
  for (const id of ['ls-sat-lo', 'ct-sat-bo-song', 'ct-xam-nhap-man', 'ag-sut-lun']) {
    const good = byId(id)?.mechanic.consequenceGood ?? '';
    assert.ok(good.includes('mô phỏng') && good.includes('có thể'), `${id}: consequenceGood must be hedged, got "${good}"`);
  }
});

test('Hotspot coordinates sit on the drawn scene objects (0.3.5 audit)', () => {
  // Vùng vật vẽ trong SceneStage (800x450 -> %): hotspot phải nằm trong
  // vùng địa hình/vật của cảnh, không lơ lửng trên trời/sông/nhà/lòng đất.
  const zones: Record<string, [number, number, number, number]> = {
    // ct-ngap-do-thi: kênh phải, cống trái-dưới, tủ điện giữa
    'nuoc-tran-bo-kenh': [88, 100, 70, 95], 'cong-trao-nguoc': [20, 42, 78, 95],
    'cot-dien-trong-nuoc': [48, 66, 62, 88],
    // ls-bang-gia: chuồng trái, bể băng giữa-dưới, khói bếp phải,
    // mây mù đúng dải sương thung lũng (ellipse 305,240 trong FrostDetails)
    'vat-nuoi-run': [4, 22, 76, 95], 'bang-vung-nuoc': [40, 58, 84, 96], 'khoi-bep': [74, 90, 42, 68],
    'may-mu-thung-lung': [30, 46, 48, 62],
    // ct-sat-bo-song: nứt mép bờ, hàm ếch, cây nghiêng trong bờ, ghe trên sông
    'nut-song-song': [40, 54, 46, 66], 'ham-ech': [54, 70, 62, 84],
    'cay-nghieng-song': [30, 46, 42, 62], 'ghe-dau-ben': [70, 94, 78, 96],
    // ct-xam-nhap-man: cống trái, lúa giữa, bể trữ phải-dưới
    'dong-qua-cong': [22, 38, 56, 78], 'la-lua-chay-mep': [42, 64, 58, 78], 'be-tru-can': [72, 88, 78, 96],
    // ag-sat-bo-bien: nhà trong đê trái, sóng/rừng giữa-phải, thuyền trên biển
    'nha-dan-trong-de': [10, 28, 50, 72], 'thuyen-ra-khoi': [80, 96, 46, 72],
    // ag-han-man: chum giữa-dưới, lúa trái, đất nứt phải-dưới
    'chum-can': [42, 60, 78, 96], 'lua-cuon-la': [8, 30, 58, 78], 'dat-nut-kho': [76, 94, 74, 92],
    // ag-ngap-trieu-mua: cống giữa, mèo hiên nhà phải, xe sân cao
    'cong-khong-thoat': [42, 58, 68, 90], 'meo-nam-hien': [72, 88, 62, 82], 'xe-may-dung': [62, 82, 58, 78],
  };
  for (const lesson of GAME_LESSONS) {
    for (const h of lesson.hotspots) {
      const z = zones[h.id];
      if (!z) continue;
      assert.ok(h.x >= z[0] && h.x <= z[1] && h.y >= z[2] && h.y <= z[3],
        `${lesson.id}/${h.id} at ${h.x},${h.y} outside scene-object zone ${z}`);
    }
  }
});

test('Action options do not leak via "người lớn/thầy cô" keyword (0.3.5)', () => {
  const mentions = (label: string) => /người lớn|thầy cô/.test(label);
  let correctMentions = 0; let wrongMentions = 0; let wrongTotal = 0;
  for (const lesson of GAME_LESSONS) {
    for (const opt of lesson.actionMission.options) {
      if (opt.id === lesson.actionMission.correctOptionId) { if (mentions(opt.label)) correctMentions++; }
      else { wrongTotal++; if (mentions(opt.label)) wrongMentions++; }
    }
  }
  assert.ok(correctMentions <= 7, `correct action mentions adult/teacher in ${correctMentions}/10 lessons`);
  assert.ok(wrongMentions >= 4, `only ${wrongMentions}/${wrongTotal} wrong actions mention adult/teacher`);
  for (const lesson of GAME_LESSONS) {
    assert.ok(lesson.watchFor.includes('toàn cảnh'), `${lesson.id}: watchFor must stay neutral`);
  }
});

test('P0 đội Mỹ 0.3.7: cấm đo độ sâu bờ suối / chạm tủ điện kể cả cùng người lớn', () => {
  // P0-1 ls-mua-lu: why + safetyActions cấm tuyệt đối đo độ sâu tại bờ suối.
  const flood = byId('ls-mua-lu');
  assert.ok(flood, 'ls-mua-lu exists');
  const floodWhy = flood.actionMission.why;
  assert.ok(
    floodWhy.includes('TUYỆT ĐỐI không ra bờ suối đo độ sâu kể cả cùng người lớn'),
    `ls-mua-lu why must ban measuring depth at the stream bank even with an adult: "${floodWhy}"`
  );
  assert.ok(floodWhy.includes('khi nước đang dâng hoặc đang chảy'), 'ls-mua-lu why: ban applies while water rises/flows');
  assert.ok(
    floodWhy.includes('không đo được bằng mắt hay thước tại chỗ'),
    'ls-mua-lu why: depth/current cannot be measured by eye or ruler on site'
  );
  assert.ok(
    flood.explain.safetyActions.some((a) => a.includes('không ra bờ suối đo độ sâu hay lội thử, kể cả cùng người lớn')),
    'ls-mua-lu safetyActions: absolute ban on measuring/wading even with an adult'
  );
  const floodCorrect = flood.actionMission.options.find((o) => o.id === flood.actionMission.correctOptionId);
  assert.ok(floodCorrect && !/đo thử|đo độ sâu|lội/.test(floodCorrect.label), 'ls-mua-lu correct action must not suggest measuring/wading');

  // P0-3 ct-ngap-do-thi: why cấm chạm/kiểm tra tủ điện khi mưa/ngập kể cả cùng người lớn.
  const urban = byId('ct-ngap-do-thi');
  assert.ok(urban, 'ct-ngap-do-thi exists');
  const urbanWhy = urban.actionMission.why;
  assert.ok(
    urbanWhy.includes('TUYỆT ĐỐI không chạm vào hay kiểm tra tủ điện khi trời mưa hoặc đang ngập, kể cả cùng người lớn'),
    `ct-ngap-do-thi why must ban touching/checking electrical cabinets in rain/flood even with an adult: "${urbanWhy}"`
  );
  assert.ok(urbanWhy.includes('tránh xa và báo người lớn hoặc đơn vị điện'), 'ct-ngap-do-thi why: keep away, report to adult/power utility');
  assert.ok(
    urban.explain.safetyActions.some((a) => a.includes('ủng đi mưa không chống được điện')),
    'ct-ngap-do-thi safetyActions: rain boots do not protect against electricity'
  );
});

test('P0 đội Mỹ 0.3.7 + 0.3.8: ag-sat-bo-bien tách nửa ven sông / ven biển, nhãn hotspot trung tính', () => {
  const coastal = byId('ag-sat-bo-bien');
  assert.ok(coastal, 'ag-sat-bo-bien exists');
  for (const [name, text] of [
    ['intro', coastal.intro],
    ['watchFor', coastal.watchFor],
    ['learningObjectives', coastal.learningObjectives.join(' ')],
  ] as const) {
    assert.ok(text.includes('hai bối cảnh') && text.includes('so sánh'), `ag-sat-bo-bien ${name}: two contexts side by side for comparison`);
    assert.ok(text.includes('ven sông'), `ag-sat-bo-bien ${name}: riverbank half named`);
    assert.ok(text.includes('ven biển') && text.includes('Kiên Giang cũ'), `ag-sat-bo-bien ${name}: coastal half (former Kien Giang) named`);
  }
  assert.ok(coastal.intro.includes('không phải một bờ vừa sông vừa biển'), 'ag-sat-bo-bien intro: not one shore that is both river and sea');
  assert.ok(coastal.watchFor.includes('không phải một bờ vừa sông vừa biển'), 'ag-sat-bo-bien watchFor: not one shore that is both river and sea');
  assert.ok(coastal.intro.includes('hàm ếch') && coastal.intro.includes('rừng ngập mặn') || coastal.intro.includes('cây ngập mặn'), 'ag-sat-bo-bien intro: ham-ech (river) vs mangrove (coast)');
  for (const h of coastal.hotspots) {
    // 0.3.8: tiền tố [Ven sông]/[Ven biển] trên nhãn cho sẵn bối cảnh
    // của đáp án trước khi học sinh tự phân biệt; nhãn phải trung tính,
    // thông tin bối cảnh chỉ ở explain hiện sau khi chạm/chọn.
    assert.ok(
      !h.label.includes('[Ven sông]') && !h.label.includes('[Ven biển]'),
      `ag-sat-bo-bien/${h.id} label must not leak river/coast context: "${h.label}"`
    );
    assert.ok(
      h.explain.startsWith('[Ven sông]') || h.explain.startsWith('[Ven biển]'),
      `ag-sat-bo-bien/${h.id} explain (after tap) must carry [Ven sông]/[Ven biển] tag`
    );
  }
  const byHotspot = new Map(coastal.hotspots.map((h) => [h.id, h]));
  assert.ok(byHotspot.get('ham-ech-bo-song')?.explain.startsWith('[Ven sông]'), 'ham-ech explain is riverbank');
  for (const id of ['song-danh-chan-de', 'khoang-trong-rung']) {
    assert.ok(byHotspot.get(id)?.explain.startsWith('[Ven biển]'), `${id} explain is coastal`);
  }
});

test('0.3.9 mục 1: ag-sat-bo-bien điểm sóng mạnh + tâm sóng trên bãi bồi phía biển, ngoài thân đê, placement vẽ khớp', () => {
  const coastal = byId('ag-sat-bo-bien');
  assert.ok(coastal, 'ag-sat-bo-bien exists');
  const waveHotspot = coastal.hotspots.find((h) => h.id === 'song-danh-chan-de');
  const wavePlacement = (coastal.mechanic.placements ?? []).find((p) => p.id === 'song-manh-bai-chua-on-dinh');
  assert.ok(waveHotspot, 'song-danh-chan-de hotspot exists');
  assert.ok(wavePlacement, 'song-manh-bai-chua-on-dinh placement exists');

  // Thân đê vẽ trong SceneStage (viewBox 800x450): đa giác
  // M240 450 L286 306 L400 246 L452 342 L440 450 Z. Biên phía biển theo y (px):
  // sườn 400,246 -> 452,342 rồi chân đê 452,342 -> 440,450. Điểm phía biển
  // phải có x(px) lớn hơn biên này; khóa dư >= 32px để vòng neo (rx 30px)
  // của placement không còn đè lên thân/chân đê.
  const dikeSeaEdgePx = (yPx: number): number =>
    yPx <= 342 ? 400 + (52 * (yPx - 246)) / 96 : 452 - (12 * (yPx - 342)) / 108;
  // Bãi bồi tiền cảnh phía biển (anGiangDetails): path
  // M472 450 Q496 380 580 382 Q700 388 800 412 V450 Z — vùng trong bãi bồi
  // quanh vệt bọt sóng M486 404 Q540 390 600 402, quy ra % cảnh.
  const onSeaSideMudflat = (pt: { x: number; y: number }, name: string) => {
    const xPx = pt.x * 8;
    const yPx = pt.y * 4.5;
    assert.ok(
      xPx >= dikeSeaEdgePx(yPx) + 32,
      `${name} at ${pt.x},${pt.y} (${xPx},${yPx}px) must sit >=32px sea-side of the dike body edge ${dikeSeaEdgePx(yPx).toFixed(1)}px at that y`
    );
    assert.ok(
      pt.x >= 60 && pt.x <= 80 && pt.y >= 86 && pt.y <= 94,
      `${name} at ${pt.x},${pt.y} must sit on the sea-side foreground mudflat zone x 60-80, y 86-94`
    );
  };
  onSeaSideMudflat(waveHotspot, 'ag-sat-bo-bien/song-danh-chan-de tâm sóng');
  onSeaSideMudflat(wavePlacement, 'ag-sat-bo-bien/song-manh-bai-chua-on-dinh điểm đặt');

  // Placement vẽ lên cảnh (PLACEMENT_ANCHORS trong SceneStage) phải khớp
  // đúng tọa độ gameData của điểm sóng mạnh, không neo lệch về thân đê.
  const sceneStage = readFileSync(new URL('./components/SceneStage.tsx', import.meta.url), 'utf8');
  const anchor = sceneStage.match(/'song-manh-bai-chua-on-dinh': \{ x: ([\d.]+), y: ([\d.]+) \}/);
  assert.ok(anchor, 'SceneStage PLACEMENT_ANCHORS has song-manh-bai-chua-on-dinh');
  const drawn = { x: Number(anchor[1]), y: Number(anchor[2]) };
  assert.deepEqual(
    drawn,
    { x: wavePlacement.x, y: wavePlacement.y },
    `placement vẽ ${drawn.x},${drawn.y} must match gameData ${wavePlacement.x},${wavePlacement.y}`
  );
  onSeaSideMudflat(drawn, 'ag-sat-bo-bien/song-manh-bai-chua-on-dinh placement vẽ');
});

test('P0/P1 ag-sat-bo-bien: sau-de ngoài inset/nhãn ven sông, khoảng trống không lệch ~100px', () => {
  const coastal = byId('ag-sat-bo-bien');
  assert.ok(coastal, 'ag-sat-bo-bien exists');
  const placements = coastal.mechanic.placements ?? [];
  const behindDike = placements.find((p) => p.id === 'sau-de');
  const gapPlacement = placements.find((p) => p.id === 'khoang-trong-hang-cay');
  const gapHotspot = coastal.hotspots.find((h) => h.id === 'khoang-trong-rung');
  assert.ok(behindDike && gapPlacement && gapHotspot, 'sau-de/khoang-trong placement + hotspot exist');

  // Neo vẽ (PLACEMENT_ANCHORS trong SceneStage) phải khớp tọa độ gameData,
  // không còn hai hệ tọa độ lệch nhau như sau-de 82,36 vs neo 16,71 trước đây.
  const sceneStage = readFileSync(new URL('./components/SceneStage.tsx', import.meta.url), 'utf8');
  const anchorOf = (id: string) => {
    const m = sceneStage.match(new RegExp(`'${id}': \\{ x: ([\\d.]+), y: ([\\d.]+) \\}`));
    assert.ok(m, `SceneStage PLACEMENT_ANCHORS has ${id}`);
    return { x: Number(m[1]), y: Number(m[2]) };
  };
  assert.deepEqual(anchorOf('sau-de'), { x: behindDike.x, y: behindDike.y },
    'sau-de placement vẽ must match gameData');
  assert.deepEqual(anchorOf('khoang-trong-hang-cay'), { x: gapPlacement.x, y: gapPlacement.y },
    'khoang-trong-hang-cay placement vẽ must match gameData');

  // P0 sau-de: hình học cảnh 800x450 — khung inset ven sông/kênh
  // (96,306,302x144) + nhãn "Ven sông/kênh (so sánh)" (104,316,152x66)
  // trong CoastalDetails; nhà trong đê tâm 152,270, mái x96-208/y178-270;
  // người quan sát chân 72,312. Cụm cây sau-de vẽ scale 0.8: ellipse
  // rx 24px, tán cao tới y-58px. Toàn bộ cụm phải nằm trên sân đất trong
  // đê biển phía trái inset, không đè inset/nhãn/nhà/người (neo cũ
  // 16%,71% = 128,320 rơi thẳng vào inset + nhãn).
  const bx = behindDike.x * 8;
  const by = behindDike.y * 4.5;
  assert.ok(bx + 24 < 96, `sau-de at ${bx},${by}px: cụm cây (mép phải ${bx + 24}) must stay left of the river inset (x>=96)`);
  assert.ok(by - 58 > 312, `sau-de at ${bx},${by}px: tán cây (đỉnh ${by - 58}) must stay below the observers' feet (y312) on the inner-dike yard`);
  assert.ok(by + 8 <= 450 && bx - 24 >= 0, `sau-de at ${bx},${by}px: cụm cây must stay inside the scene`);
  assert.ok(Math.hypot(bx - 152, by - 270) >= 120,
    `sau-de at ${bx},${by}px must stay clear of the inner-dike house at 152,270`);

  // P1 khoảng trống: hai đước vẽ ở 486,358 và 634,358 (CoastalDetails),
  // tán quanh y244-300 nên tâm khoảng trống tán ~560,270; gốc trồng giữa
  // hai thân ở dải rễ/thân y320-345. Tâm hotspot và điểm đặt phải cùng
  // trục x giữa hai cây và lệch dọc <=72px (trước: 560,252 vs 560,360
  // lệch 108px, ellipse đặt trên mặt nước dưới hàng cây).
  const hx = gapHotspot.x * 8;
  const hy = gapHotspot.y * 4.5;
  const gx = gapPlacement.x * 8;
  const gy = gapPlacement.y * 4.5;
  assert.equal(gx, hx, 'khoang-trong placement and hotspot must share the gap axis x');
  assert.ok(gx > 486 + 30 && gx < 634 - 30,
    `khoang-trong placement x ${gx}px (ellipse rx30) must sit between the mangroves at 486/634`);
  assert.ok(hy >= 255 && hy <= 285, `khoang-trong hotspot y ${hy}px must sit in the canopy-gap band 255-285`);
  assert.ok(gy >= 320 && gy <= 345, `khoang-trong placement y ${gy}px must sit in the trunk/root band 320-345 between the mangroves`);
  assert.ok(gy - hy <= 72, `khoang-trong placement/hotspot vertical offset ${gy - hy}px must stay <=72px (was 108px)`);
});

test('P0 đội Mỹ 0.3.7: mọi neo SGK trong greenmapData có nhãn CHƯA KIỂM CHỨNG bản in', async () => {
  const { LOCAL_ASSIGNMENTS } = await import('../data/greenmapData');
  const label = '(neo định hướng — CHƯA KIỂM CHỨNG bản in, không ghi số trang)';
  assert.ok(LOCAL_ASSIGNMENTS.length >= 1, 'assignments exist');
  for (const a of LOCAL_ASSIGNMENTS) {
    assert.ok(a.sgkAnchor.includes(label), `${a.id}: sgkAnchor missing unverified-print label: "${a.sgkAnchor}"`);
  }
  const bai17 = LOCAL_ASSIGNMENTS.find((a) => a.sgkAnchor.includes('Bài 17'));
  assert.ok(bai17, 'Bài 17 anchor exists');
  assert.ok(
    bai17.sgkAnchor.includes(`Bài 17 ${label}`),
    `Bài 17 label must sit right next to the lesson name: "${bai17.sgkAnchor}"`
  );
});

test('P0 đội Mỹ 0.3.7: không cấm có điều kiện "chưa rõ độ sâu" đứng một mình', () => {
  // Mẫu cấm hở: "không qua ... chưa rõ độ sâu" đọc ngược thành
  // "biết độ sâu thì được qua". Mọi câu chứa mẫu này phải kèm cấm
  // tuyệt đối bất kể tưởng đã biết độ sâu.
  const collect = (value: unknown, out: string[] = []): string[] => {
    if (typeof value === 'string') out.push(value);
    else if (Array.isArray(value)) value.forEach((v) => collect(v, out));
    else if (value && typeof value === 'object') Object.values(value).forEach((v) => collect(v, out));
    return out;
  };
  for (const lesson of GAME_LESSONS) {
    for (const text of collect(lesson)) {
      if (text.includes('chưa rõ độ sâu')) {
        assert.ok(
          text.includes('kể cả khi tưởng đã biết độ sâu'),
          `${lesson.id}: conditional ban "chưa rõ độ sâu" without absolute ban: "${text}"`
        );
      }
    }
  }
  for (const id of ['ls-mua-lu', 'ct-ngap-do-thi', 'ag-ngap-trieu-mua']) {
    const lesson = byId(id);
    assert.ok(lesson, `${id} exists`);
    const joined = lesson.explain.safetyActions.join(' ');
    for (const marker of [
      'kể cả khi tưởng đã biết độ sâu',
      'biết độ sâu không phải điều kiện an toàn',
      'chỉ đi lại khi nước đã rút và người lớn/chính quyền xác nhận tuyến',
    ]) {
      assert.ok(joined.includes(marker), `${id} safetyActions missing "${marker}"`);
    }
    assert.ok(!joined.includes('chưa rõ độ sâu'), `${id} safetyActions still carries conditional ban`);
  }
});

test('ls-bang-gia: không còn phần tử nắng trong cảnh băng giá (0.3.9 mục 2)', () => {
  const frost = byId('ls-bang-gia');
  assert.ok(frost, 'ls-bang-gia exists');
  // Dữ liệu bài: không hotspot nắng (id/label/explain), decoy thay thế là mây mù.
  for (const h of frost.hotspots) {
    assert.doesNotMatch(`${h.id} ${h.label} ${h.explain}`, /nắng|nang-|☀/i,
      `ls-bang-gia/${h.id}: sun element must not return to the frost scene`);
  }
  assert.ok(frost.hotspots.some((h) => h.id === 'may-mu-thung-lung' && !h.isSignal),
    'ls-bang-gia: fog decoy on the valley mist band replaces the sun decoy');
  // Mã vẽ cảnh: hàm Frost (SceneStage) + FrostDetails (langSonDetails)
  // không chứa marker nắng/mặt trời; icon 'sun' chỉ còn cho bài khác.
  const stage = readFileSync(new URL('./components/SceneStage.tsx', import.meta.url), 'utf8');
  const frostScene = stage.slice(stage.indexOf('function Frost('), stage.indexOf('function UrbanFlood('));
  assert.ok(frostScene.length > 0, 'Frost scene slice found');
  assert.doesNotMatch(frostScene, /sun|nắng|#fbbf24|#f59e0b/i,
    'SceneStage Frost: no sun element in the frost scene');
  assert.doesNotMatch(stage, /nang-nhe/, 'SceneStage: nang-nhe marker fully removed');
  const details = readFileSync(new URL('./components/scenes/langSonDetails.tsx', import.meta.url), 'utf8');
  const frostDetails = details.slice(details.indexOf('export function FrostDetails'));
  assert.ok(frostDetails.length > 0, 'FrostDetails slice found');
  assert.doesNotMatch(frostDetails, /sun|nắng|nang-/i,
    'langSonDetails FrostDetails: no sun element in the frost scene');
});

test('P1 T2-01/T2-03: từ khóa dè dặt/người lớn không còn là dấu hiệu một phía', () => {
  let predCorrect = 0, predWrong = 0, actCorrect = 0, actWrong = 0;
  for (const l of GAME_LESSONS) {
    for (const o of l.predict.options) {
      if (!o.label.toLowerCase().includes('có thể')) continue;
      if (o.id === l.predict.correctOptionId) predCorrect += 1; else predWrong += 1;
    }
    for (const o of l.actionMission.options) {
      if (!/người lớn|thầy cô/.test(o.label)) continue;
      if (o.id === l.actionMission.correctOptionId) actCorrect += 1; else actWrong += 1;
    }
  }
  // Tỉ lệ "có thể" ở đáp án đúng (x/10) không vượt tỉ lệ ở đáp án sai (x/20).
  assert.ok(predCorrect / 10 <= predWrong / 20 + 0.001,
    `có thể: đúng ${predCorrect}/10 vs sai ${predWrong}/20`);
  // "Người lớn/thầy cô" xuất hiện cả ở hành động sai (có mặt người lớn
  // không làm việc nguy hiểm thành an toàn): ít nhất 8/20 phương án sai.
  assert.ok(actWrong >= 8, `người lớn ở hành động sai ${actWrong}/20 (đúng ${actCorrect}/10)`);
});

test('P1 T1-02/T2-05/T2-06: tuyến ct-ngap khô có xác nhận, nhãn đặt cây, hint không nói hướng', () => {
  const ct = byId('ct-ngap-do-thi');
  assert.ok(ct, 'ct-ngap-do-thi exists');
  const route = ct.mechanic.choices?.find((c) => c.id === 'truc-duong-cao');
  assert.ok(route, 'truc-duong-cao exists');
  assert.ok(route.label.includes('người lớn xác nhận'), route.label);
  assert.ok(!/nước bẩn|qua nước đọng/.test(route.consequence), route.consequence);
  assert.ok(route.consequence.includes('không lội qua'), route.consequence);
  assert.ok(!ct.mechanic.consequenceMid.includes('qua nước đọng'), ct.mechanic.consequenceMid);

  const ag = byId('ag-sat-bo-bien');
  assert.ok(ag, 'ag-sat-bo-bien exists');
  const good = (ag.mechanic.placements ?? []).filter((p) => p.quality >= 0.8);
  assert.equal(good.length, 3);
  assert.ok(good.filter((p) => p.label.includes('ổn định')).length <= 1,
    `nhãn vị trí tốt còn lặp "ổn định": ${good.map((p) => p.label).join(' | ')}`);
  assert.equal(new Set(good.map((p) => p.label.length)).size, 3,
    'ba nhãn vị trí tốt không còn cùng độ dài');

  for (const l of GAME_LESSONS) {
    assert.ok(!/quá mạnh|không cần dồn|đóng kín mãi|dồn hết cho một nhóm/i.test(l.mechanic.hint),
      `${l.id}: hint còn nói hướng đáp án: "${l.mechanic.hint}"`);
  }
});


test('0.3.12: ag-ngap cấm tuyệt đối qua nước chảy/dâng, ag-sat hết chữ cũ cạnh nhau/nửa', () => {
  const flood = byId('ag-ngap-trieu-mua');
  assert.ok(flood, 'ag-ngap-trieu-mua exists');
  const safety = flood.explain.safetyActions.join(' ');
  assert.ok(safety.includes('Không qua đoạn ngập khi nước đang chảy hoặc đang dâng, kể cả khi tưởng đã biết độ sâu'), safety);
  assert.ok(!JSON.stringify(flood).includes('tránh điện, hố ga và nước sâu'), 'ag-ngap: bỏ câu tránh nước sâu đọc ngược nước nông qua được');
  const coastal = byId('ag-sat-bo-bien');
  assert.ok(coastal, 'ag-sat-bo-bien exists');
  const coastalJson = JSON.stringify(coastal);
  assert.ok(!coastalJson.includes('Hai bối cảnh cạnh nhau'), 'ag-sat: bỏ chữ cũ cạnh nhau');
  assert.ok(!coastalJson.includes('nửa ven sông') && !coastalJson.includes('nửa ven biển'), 'ag-sat: bỏ chữ cũ nửa ven sông/ven biển');
  assert.ok(coastal.mechanic.prompt.includes('Cảnh chính ven biển') && coastal.mechanic.prompt.includes('khung nhỏ ven sông/kênh để so sánh'), coastal.mechanic.prompt);
});

test('0.3.12: GameShell nút Tiếp tục dùng requiredTapCount từ engine, không khóa cứng 3', () => {
  const shell = readFileSync(new URL('./components/GameShell.tsx', import.meta.url), 'utf8');
  assert.ok(shell.includes('view.requiredTapCount'), 'GameShell đọc ngưỡng từ StageView');
  assert.ok(shell.includes('disabled={remainingTaps > 0}'), 'nút Tiếp tục khóa theo remainingTaps');
  assert.ok(!shell.includes('tappedCount < 3') && !shell.includes('3 - tappedCount'), 'không còn ngưỡng cứng 3');
});

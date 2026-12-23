import test from 'node:test';
import assert from 'node:assert/strict';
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
  const stable = placements.find((pl) => pl.label.includes('Bãi bồi ổn định') && pl.label.includes('cao độ triều'));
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
    // ls-bang-gia: chuồng trái, bể băng giữa-dưới, khói bếp phải
    'vat-nuoi-run': [4, 22, 76, 95], 'bang-vung-nuoc': [40, 58, 84, 96], 'khoi-bep': [74, 90, 42, 68],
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
  for (const id of ['ls-mua-lu', 'ct-ngap-do-thi']) {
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

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME_LESSONS } from './gameData';

/**
 * Khóa chồng vùng chạm hotspot ở khung mobile 332×187 (16:9).
 *
 * Đo hiện trạng 0.3.6 (tâm hiển thị, nút tròn đường kính D chồng nhau
 * khi khoảng cách tâm < D):
 * - D=48px: 15 cặp chồng, ở 9/10 bài.
 * - D=44px: 9 cặp chồng, ở 6/10 bài. (scene.css thu vùng chạm xuống
 *   tối thiểu 44px khi khung cảnh ≤400px, giữ 48px ở khung rộng.)
 * - Cặp gần nhất: ag-han-man lua-cuon-la/dieu-giay 30,6px;
 *   ag-ngap-trieu-mua cong-khong-thoat/bo-bao-ri-nuoc 34,4px.
 * CSS thuần không biết khoảng cách từng cặp nên 9 cặp <44px vẫn chồng
 * một phần; test này khóa không tệ hơn hiện trạng. Muốn hết hẳn cần
 * SceneStage chọn tâm gần nhất khi chạm — khi đó cập nhật test này.
 *
 * Tâm hiển thị sao chép displayPos của SceneStage (kẹp 6..94 / 9..92,
 * đẩy y<21 ở hai mép xuống 21 để tránh badge) vì không import được
 * .tsx + .css vào node test. Đổi displayPos thì sửa cả ở đây.
 */

const FRAME_W = 332;
const FRAME_H = 187;

function displayPos(h: { x: number; y: number }): { x: number; y: number } {
  const x = Math.min(94, Math.max(6, Number.isNaN(h.x) ? 50 : h.x));
  let y = Math.min(92, Math.max(9, Number.isNaN(h.y) ? 50 : h.y));
  if (y < 21 && (x < 36 || x > 70)) y = 21;
  return { x, y };
}

interface Pair { lesson: string; a: string; b: string; dist: number }

function allPairs(): Pair[] {
  const pairs: Pair[] = [];
  for (const lesson of GAME_LESSONS) {
    const pts = lesson.hotspots.map((h) => ({ id: h.id, ...displayPos(h) }));
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = ((pts[i].x - pts[j].x) / 100) * FRAME_W;
        const dy = ((pts[i].y - pts[j].y) / 100) * FRAME_H;
        pairs.push({ lesson: lesson.id, a: pts[i].id, b: pts[j].id, dist: Math.hypot(dx, dy) });
      }
    }
  }
  return pairs.sort((p, q) => p.dist - q.dist);
}

// Khoảng cách tâm gần nhất từng bài, đo 0.3.6 ở khung 332×187 (px).
const BASELINE_MIN: Record<string, number> = {
  'ls-mua-lu': 59.5,
  'ls-sat-lo': 47.4,
  'ls-bang-gia': 44.0,
  'ct-ngap-do-thi': 44.6,
  'ct-sat-bo-song': 40.1,
  'ct-xam-nhap-man': 42.9,
  'ag-sat-bo-bien': 43.2,
  'ag-sut-lun': 40.1,
  'ag-han-man': 30.6,
  'ag-ngap-trieu-mua': 34.4,
};

test('hotspot spacing 332x187: pairs <48px and <44px not worse than 0.3.6 baseline', (t) => {
  const pairs = allPairs();
  const under48 = pairs.filter((p) => p.dist < 48);
  const under44 = pairs.filter((p) => p.dist < 44);
  const lessons48 = new Set(under48.map((p) => p.lesson)).size;
  const lessons44 = new Set(under44.map((p) => p.lesson)).size;
  t.diagnostic(
    `332x187: <48px ${under48.length} cặp/${lessons48} bài; <44px ${under44.length} cặp/${lessons44} bài; ` +
      `gần nhất ${pairs[0].lesson} ${pairs[0].a}/${pairs[0].b} ${pairs[0].dist.toFixed(1)}px`
  );
  for (const p of under48) {
    t.diagnostic(`  ${p.lesson}: ${p.a} ~ ${p.b} = ${p.dist.toFixed(1)}px`);
  }
  assert.ok(under48.length <= 15, `cặp <48px: ${under48.length} > 15 (hiện trạng 0.3.6)`);
  assert.ok(under44.length <= 9, `cặp <44px: ${under44.length} > 9 (hiện trạng 0.3.6)`);
  assert.ok(lessons48 <= 9, `bài có cặp <48px: ${lessons48} > 9`);
  assert.ok(lessons44 <= 6, `bài có cặp <44px: ${lessons44} > 6`);
});

test('hotspot spacing 332x187: per-lesson closest pair not closer than baseline', () => {
  const pairs = allPairs();
  for (const lesson of GAME_LESSONS) {
    const mine = pairs.filter((p) => p.lesson === lesson.id);
    const baseline = BASELINE_MIN[lesson.id];
    assert.ok(baseline !== undefined, `${lesson.id}: thiếu baseline, bổ sung số đo vào test`);
    assert.ok(
      mine[0].dist >= baseline - 0.15,
      `${lesson.id}: cặp gần nhất ${mine[0].a}/${mine[0].b} ${mine[0].dist.toFixed(1)}px < baseline ${baseline}px`
    );
  }
});

test('scene.css: touch target 48px wide frame, minimum 44px at <=400px frame', () => {
  const css = readFileSync(new URL('./components/scene.css', import.meta.url), 'utf8');
  assert.match(css, /\.gm-scene-hotspot \{[^}]*width: 48px; height: 48px;/, 'mặc định 48px');
  assert.match(css, /@media \(max-width: 400px\) \{[^}]*\.gm-scene-hotspot \{ width: 44px; height: 44px; min-width: 44px; min-height: 44px; \}/, 'viewport hẹp: 44px');
  assert.match(css, /@container \(max-width: 400px\) \{[^}]*\.gm-scene-hotspot \{ width: 44px; height: 44px; min-width: 44px; min-height: 44px; \}/, 'khung cảnh hẹp: 44px');
  assert.doesNotMatch(css, /\.gm-scene-hotspot \{[^}]*width: (?:[0-3]\d|4[0-3])px/, 'không thu dưới 44px');
});

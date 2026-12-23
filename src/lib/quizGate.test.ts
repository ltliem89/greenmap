import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDisplayOrder,
  independentTargetPositions,
  maskUncheckedSelections,
  scoreCheckedStages,
} from '../components/AssignmentModal';
import { LOCAL_ASSIGNMENTS } from '../data/greenmapData';

// Trắc nghiệm hết lộ đáp án trước khi bấm Kiểm tra.

test('Probing every option before "Kiểm tra" never raises displayed points (12 questions)', () => {
  let probed = 0;
  for (const assignment of LOCAL_ASSIGNMENTS) {
    const n = assignment.questions.length;
    const unchecked = Array(n).fill(false);
    // Bấm dò: thử mọi tổ hợp hành động × lý do của từng câu, chưa kiểm tra.
    assignment.questions.forEach((q, stage) => {
      for (let action = 0; action < q.visualOptions.length; action += 1) {
        for (let why = 0; why < q.whyOptions.length; why += 1) {
          const selAction = Array(n).fill(null);
          const selWhy = Array(n).fill(null);
          selAction[stage] = action;
          selWhy[stage] = why;
          const result = scoreCheckedStages(assignment.questions, selAction, selWhy, unchecked);
          assert.equal(result.points, 0, `${q.id} action=${action} why=${why}: points leaked before check`);
          assert.equal(result.stars, 0, `${q.id}: stars leaked before check`);
          assert.equal(result.score, 0, `${q.id}: score leaked before check`);
          probed += 1;
        }
      }
    });
    // Chọn đúng hết nhưng chưa bấm Kiểm tra: vẫn 0 điểm hiển thị.
    const allRight = scoreCheckedStages(
      assignment.questions,
      assignment.questions.map((q) => q.correctIndex),
      assignment.questions.map((q) => q.correctWhyIndex),
      unchecked
    );
    assert.equal(allRight.points, 0, `${assignment.id}: full-correct probing must still show 0`);
  }
  assert.equal(probed, 12 * 16);
});

test('Points appear only after "Kiểm tra": 100 both tiers, 50 action only, per checked stage', () => {
  for (const assignment of LOCAL_ASSIGNMENTS) {
    const n = assignment.questions.length;
    const selAction = assignment.questions.map((q) => q.correctIndex);
    const selWhy = assignment.questions.map((q) => q.correctWhyIndex);

    const oneChecked = scoreCheckedStages(
      assignment.questions, selAction, selWhy,
      Array.from({ length: n }, (_, i) => i === 0)
    );
    assert.equal(oneChecked.points, 100, `${assignment.id}: only checked stage may count`);

    const allChecked = scoreCheckedStages(assignment.questions, selAction, selWhy, Array(n).fill(true));
    assert.equal(allChecked.points, n * 100);
    assert.equal(allChecked.stars, 3);

    const wrongWhy = assignment.questions.map((q) => (q.correctWhyIndex + 1) % q.whyOptions.length);
    const actionOnly = scoreCheckedStages(assignment.questions, selAction, wrongWhy, Array(n).fill(true));
    assert.equal(actionOnly.points, n * 50);
  }
  assert.deepEqual(maskUncheckedSelections([1, 2, null], [true, false, true]), [1, null, null]);
});

test('Correct-answer positions shuffle independently per question (no A/B/C/D permutation to deduce the last)', () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    const targets = independentTargetPositions(4, seed);
    assert.equal(targets.length, 4);
    for (let stage = 0; stage < 4; stage += 1) {
      assert.ok(targets[stage] >= 0 && targets[stage] < 4, `seed ${seed}: target out of range`);
      for (let correct = 0; correct < 4; correct += 1) {
        const order = buildDisplayOrder(4, correct, targets[stage], seed * 31 + stage);
        assert.deepEqual([...order].sort(), [0, 1, 2, 3], 'display order must be a permutation');
        assert.equal(order[targets[stage]], correct, 'correct answer must sit at its shuffled target');
      }
    }
  }
  // Không hoán vị cân bằng: vị trí trùng nhau trong cùng lượt là bình thường.
  let nonPermutation = 0;
  for (let seed = 1; seed <= 400; seed += 1) {
    const targets = independentTargetPositions(4, seed);
    if (new Set(targets).size < 4) nonPermutation += 1;
  }
  assert.ok(nonPermutation > 200, `expected most attempts to repeat a position, got ${nonPermutation}/400`);

  // Câu cuối không suy ra được từ 3 câu đầu: cùng tiền tố 3 vị trí, vị trí
  // câu 4 vẫn nhận nhiều giá trị khác nhau qua các hạt giống.
  const byPrefix = new Map<string, Set<number>>();
  for (let seed = 1; seed <= 4000; seed += 1) {
    const t = independentTargetPositions(4, seed);
    const key = t.slice(0, 3).join(',');
    if (!byPrefix.has(key)) byPrefix.set(key, new Set());
    byPrefix.get(key)!.add(t[3]);
  }
  const maxLastVariants = Math.max(...[...byPrefix.values()].map((v) => v.size));
  assert.equal(maxLastVariants, 4, 'last position must not be deducible from the first three');

  // Phân bố đều xấp xỉ 25% mỗi vị trí (không lệch hệ thống).
  const counts = [0, 0, 0, 0];
  for (let seed = 1; seed <= 4000; seed += 1) {
    for (const t of independentTargetPositions(4, seed)) counts[t] += 1;
  }
  for (const c of counts) {
    assert.ok(c > 16000 * 0.2 && c < 16000 * 0.3, `position distribution skewed: ${counts}`);
  }

  // Tầng lý do độc lập tầng hành động: trùng vị trí chỉ ở mức ngẫu nhiên ~25%.
  let same = 0;
  let total = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const action = independentTargetPositions(4, seed);
    const why = independentTargetPositions(4, seed ^ 0x5bd1e995);
    for (let i = 0; i < 4; i += 1) {
      total += 1;
      if (action[i] === why[i]) same += 1;
    }
  }
  assert.ok(same / total > 0.15 && same / total < 0.35, `why tier not independent: ${same}/${total}`);
});

test('AssignmentModal locks action at why tier and hides score until check (source gate)', () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AssignmentModal.tsx'), 'utf8');
  assert.ok(!src.includes('liveResult'), 'live (unchecked) score must not exist');
  assert.ok(src.includes('scoreCheckedStages'), 'displayed points must come from checked stages only');
  assert.ok(
    src.includes('if (stageChecked || stageAction !== null) return;'),
    'action must lock once chosen / after result'
  );
  assert.ok(src.includes('disabled={stageChecked || stageAction !== null}'), 'action cards disabled after lock');
  assert.ok(!src.includes('useState(1)'), 'fixed shuffle seed must be gone');
  assert.ok(!src.includes('balancedTargetPositions'), 'balanced permutation must be gone');
  assert.ok(src.includes('independentTargetPositions'), 'positions must shuffle independently per question');
  // aria-pressed cho cả tầng hành động và tầng lý do; phản hồi role=status.
  assert.ok((src.match(/aria-pressed=\{isPicked\}/g) ?? []).length >= 2, 'why options need aria-pressed');
  assert.ok(src.includes('role="status"'), 'checked feedback must be announced via role=status');
});


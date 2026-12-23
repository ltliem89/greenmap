import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  balancedTargetPositions,
  buildBalancedDisplayOrder,
  maskUncheckedSelections,
  scoreCheckedStages,
} from '../components/AssignmentModal';
import { evaluatePrediction } from '../components/PredictionGate';
import { LOCAL_ASSIGNMENTS } from '../data/greenmapData';
import type { AlertResult } from '../types';

// VIỆC 1 (P0) — trắc nghiệm hết lộ đáp án + khóa dự đoán giáo dục.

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

test('Displayed correct-answer positions are balanced A/B/C/D per attempt, seed varies order', () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    const targets = balancedTargetPositions(4, seed);
    assert.deepEqual([...targets].sort(), [0, 1, 2, 3], `seed ${seed}: targets not a permutation of A/B/C/D`);
    for (let stage = 0; stage < 4; stage += 1) {
      for (let correct = 0; correct < 4; correct += 1) {
        const order = buildBalancedDisplayOrder(4, correct, targets[stage], seed * 31 + stage);
        assert.deepEqual([...order].sort(), [0, 1, 2, 3], 'display order must be a permutation');
        assert.equal(order[targets[stage]], correct, 'correct answer must sit at its balanced target');
      }
    }
  }
  // Hạt giống khác nhau cho thứ tự khác nhau (không cố định một mẫu hiển thị).
  const orders = new Set(
    Array.from({ length: 20 }, (_, i) => balancedTargetPositions(4, i + 1).join(','))
  );
  assert.ok(orders.size >= 8, `expected varied target orders across seeds, got ${orders.size}`);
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
});

test('PredictionGate: no pre-selected draft, no "Đổi dự đoán" unlock after locking (source gate)', () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/PredictionGate.tsx'), 'utf8');
  assert.ok(!src.includes('Đổi dự đoán'), 'in-place prediction change must be removed');
  assert.ok(
    src.includes('useState<PredictionChoice | null>(null)'),
    'student must explicitly choose before locking (no default choice)'
  );
  assert.ok(src.includes('disabled={draftChoice === null}'), 'lock button disabled until a choice is made');
  assert.ok(!src.includes('onClick={onResetPrediction}'), 'gate must not unlock itself after result is visible');
});

test('evaluatePrediction only matches the locked choice against the actual outcome', () => {
  const base = {
    level: 'WARN',
    angleDiffDeg: 10,
    towardStreak: 3,
  } as unknown as AlertResult;
  assert.equal(evaluatePrediction('family_card', base, 1, true).matched, true);
  assert.equal(evaluatePrediction('no_card', base, 1, true).matched, false);
  assert.equal(evaluatePrediction('no_card', base, 0, false).matched, true);
  const gray = { ...base, level: 'UNKNOWN_GRAY' } as unknown as AlertResult;
  assert.equal(evaluatePrediction('gray_unknown', gray, 0, true).matched, true);
  assert.equal(evaluatePrediction('family_card', gray, 0, true).matched, false);
});

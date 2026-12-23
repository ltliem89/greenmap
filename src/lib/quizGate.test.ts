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
import { evaluatePrediction, freezePredictionOutcome } from '../components/PredictionGate';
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

test('PredictionGate: no pre-selected draft, no "Đổi dự đoán" unlock after locking (source gate)', () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/PredictionGate.tsx'), 'utf8');
  assert.ok(!src.includes('Đổi dự đoán'), 'in-place prediction change must be removed');
  assert.ok(
    src.includes('useState<PredictionChoice | null>(null)'),
    'student must explicitly choose before locking (no default choice)'
  );
  assert.ok(src.includes('disabled={draftChoice === null}'), 'lock button disabled until a choice is made');
  assert.ok(!src.includes('onClick={onResetPrediction}'), 'gate must not unlock itself after result is visible');
  // Gợi ý lựa chọn không ghi sẵn điều kiện đáp án.
  for (const leaked of ['1–2 km hướng tới và đủ đồng ý', 'đi ngang/ra xa hoặc thiếu đồng ý', 'GPS lệch khoảng lớn']) {
    assert.ok(!src.includes(leaked), `choice hint leaks answer condition: ${leaked}`);
  }
  assert.ok(!src.includes('hint:'), 'prediction choices must not carry condition hints');
  // Outcome không còn chỉ mở ở nhánh mạnh/có thẻ: chốt bằng nút, mọi nhánh.
  assert.ok(!src.includes('outcomeReady'), 'outcome must not be gated to STRONG/DANGER/card branches');
  assert.ok(src.includes('Chốt kết quả tại thời điểm này'), 'explicit freeze-outcome button required');
  assert.ok(src.includes('freezePredictionOutcome'), 'outcome must come from a frozen snapshot');
  assert.ok(src.includes('role="status"'), 'outcome feedback must be announced via role=status');
});

test('Scenario parameters freeze after locking prediction (source gate)', () => {
  const sim = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SimulationControls.tsx'), 'utf8');
  // Mặc định tương thích ngược: chưa truyền scenarioFrozen thì đóng băng
  // theo predictionLocked; hướng/rẽ/độ lệch đều disable khi đóng băng.
  assert.ok(sim.includes('scenarioFrozen ?? predictionLocked'), 'freeze must default to predictionLocked');
  assert.ok((sim.match(/disabled=\{!simActive \|\| frozen\}/g) ?? []).length >= 5, 'direction/turn buttons must disable when frozen');
  assert.ok(sim.includes('disabled={frozen}'), 'accuracy options must disable when frozen');
  assert.ok(sim.includes('role="status"'), 'frozen notice must be announced');

  const fam = fs.readFileSync(path.resolve(process.cwd(), 'src/components/FamilyCard.tsx'), 'utf8');
  assert.ok(fam.includes('scenarioFrozen'), 'FamilyCard must accept scenarioFrozen');
  assert.ok((fam.match(/disabled=\{scenarioFrozen\}/g) ?? []).length >= 4, 'opt-in toggles + clear + stop-sharing must disable when frozen');
  assert.ok(fam.includes('role="status"'), 'frozen opt-in notice must be announced');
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

test('freezePredictionOutcome opens every branch incl. no_card, only after a sample, snapshot immutable', () => {
  const pred = (choice: 'family_card' | 'no_card' | 'gray_unknown') => ({
    choice,
    reason: '',
    lockedAtMs: 1000,
  });
  const alertAt = (level: string) =>
    ({ level, angleDiffDeg: 10, towardStreak: 3 }) as unknown as AlertResult;

  // Chưa chạy (OFF): chưa có kết quả để chốt, không suy diễn no_card.
  assert.equal(freezePredictionOutcome(pred('no_card'), alertAt('OFF'), 0, true, 2000), null);

  // Nhánh no_card mở được ở mức thấp và ở WARN thiếu đồng ý.
  const safe = freezePredictionOutcome(pred('no_card'), alertAt('MONITOR'), 0, true, 2000);
  assert.equal(safe?.actual, 'no_card');
  assert.equal(safe?.matched, true);
  const warnNoOptIn = freezePredictionOutcome(pred('family_card'), alertAt('WARN'), 0, false, 2000);
  assert.equal(warnNoOptIn?.actual, 'no_card');
  assert.equal(warnNoOptIn?.matched, false);

  // Nhánh có thẻ và xám vẫn chốt được như trước.
  assert.equal(freezePredictionOutcome(pred('family_card'), alertAt('WARN'), 1, true, 2000)?.actual, 'family_card');
  assert.equal(freezePredictionOutcome(pred('gray_unknown'), alertAt('UNKNOWN_GRAY'), 0, true, 2000)?.actual, 'gray_unknown');

  // Snapshot đóng băng: trạng thái live đổi sau chốt không đổi snapshot.
  assert.ok(safe && Object.isFrozen(safe), 'snapshot must be frozen');
  const later = evaluatePrediction('no_card', alertAt('STRONG'), 2, true);
  assert.equal(later.matched, false, 'live state really did flip after the freeze point');
  assert.equal(safe?.matched, true, 'frozen snapshot must not follow live state');
  assert.equal(safe?.level, 'MONITOR');
  assert.equal(safe?.familyEventsCount, 0);
  assert.equal(safe?.predictionLockedAtMs, 1000);
});

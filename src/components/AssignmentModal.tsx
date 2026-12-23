import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCopy,
  Heart,
  Info,
  MapPin,
  RotateCcw,
  Send,
  Star,
  Volume2,
  VolumeX,
  X,
  XCircle,
  ChevronRight,
} from 'lucide-react';
import type {
  AssignmentProgress,
  EducationalAssignment,
  LatLng,
  SafeLandmark,
} from '../types';
import { buildShuffledOrder, findNearestSafeLandmarks, scoreAssignment } from '../lib/weatherAndRisk';
import { formatDistanceVi } from '../lib/geo';
import { playGameSound } from '../lib/audioAlert';
import { ScenarioChoiceArt } from './ScenarioChoiceArt';
import { SceneIllustration } from './SituationArt';
import { IMAGE_MANIFEST_BY_ID } from '../data/imageManifest';
import { LANDMARK_CHIP_STANDARD, LANDMARK_NAME_STANDARD } from '../lib/copyAndBudget';

interface AssignmentModalProps {
  open: boolean;
  assignment: EducationalAssignment | null;
  landmarks: SafeLandmark[];
  studentPos: LatLng | null;
  isSimPosition: boolean;
  progress: AssignmentProgress | null;
  muted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
  onMarkAssigned: (assignmentId: string) => void;
  onComplete: (progress: AssignmentProgress) => void;
}

/**
 * VIỆC 1 (P0) — chống lộ đáp án trắc nghiệm.
 * Điểm/sao CHỈ tính từ các màn đã bấm "Kiểm tra": lựa chọn chưa kiểm tra bị
 * che (mask) thành null trước khi chấm, nên bấm dò qua mọi phương án trước
 * "Kiểm tra" không làm điểm hiển thị tăng và không lộ đúng/sai.
 */
export function maskUncheckedSelections(
  selected: Array<number | null>,
  checkedStages: boolean[]
): Array<number | null> {
  return selected.map((v, i) => (checkedStages[i] ? v : null));
}

export function scoreCheckedStages(
  questions: EducationalAssignment['questions'],
  selectedAction: Array<number | null>,
  selectedWhy: Array<number | null>,
  checkedStages: boolean[]
) {
  return scoreAssignment(
    questions,
    maskUncheckedSelections(selectedAction, checkedStages),
    maskUncheckedSelections(selectedWhy, checkedStages)
  );
}

/**
 * Vị trí hiển thị của đáp án đúng xáo ĐỘC LẬP từng câu: mỗi câu rút vị trí
 * riêng từ (hạt giống lượt, chỉ số câu), không cân bằng/hoán vị A/B/C/D
 * trong lượt. Cân bằng theo khối 4 câu cho phép suy ra vị trí đáp án câu
 * cuối từ 3 câu đầu đã kiểm tra; xáo độc lập thì vị trí có thể trùng nhau
 * và câu sau không suy ra được từ câu trước. Tầng hành động và tầng lý do
 * dùng hạt giống khác nhau nên hai tầng cũng độc lập với nhau.
 */
function hash32(n: number): number {
  let x = n >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

export function independentTargetPositions(
  count: number,
  seed: number,
  optionCount = 4
): number[] {
  return Array.from({ length: count }, (_, stage) =>
    hash32((seed >>> 0) ^ Math.imul(stage + 1, 0x9e3779b1)) % optionCount
  );
}

/** Thứ tự hiển thị (displayIdx -> origIdx) đặt đáp án đúng tại targetPos. */
export function buildDisplayOrder(
  length: number,
  correctIndex: number,
  targetPos: number,
  seed: number
): number[] {
  const target = ((targetPos % length) + length) % length;
  const others = Array.from({ length }, (_, i) => i).filter((i) => i !== correctIndex);
  const shuffledOthers = buildShuffledOrder(others.length, hash32(seed)).map((i) => others[i]);
  const order: number[] = [];
  let next = 0;
  for (let pos = 0; pos < length; pos += 1) {
    order.push(pos === target ? correctIndex : shuffledOthers[next++]);
  }
  return order;
}

const randomAttemptSeed = () => Math.floor(Math.random() * 1_000_000_000) + 1;

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
  open,
  assignment,
  landmarks,
  studentPos,
  isSimPosition,
  progress,
  muted,
  onToggleMute,
  onClose,
  onMarkAssigned,
  onComplete,
}) => {
  const [seed, setSeed] = useState(randomAttemptSeed);
  const [stageIdx, setStageIdx] = useState(0);
  const [selectedAction, setSelectedAction] = useState<Array<number | null>>([]);
  const [selectedWhy, setSelectedWhy] = useState<Array<number | null>>([]);
  const [checkedStages, setCheckedStages] = useState<boolean[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [lives, setLives] = useState(3);
  const [sceneImgError, setSceneImgError] = useState(false);
  const [copyStatus, setCopyStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [markToast, setMarkToast] = useState<string | null>(null);

  const resetAttempt = (questionCount: number) => {
    // Lượt mới: hạt giống mới, điểm/lựa chọn lượt cũ xóa sạch, không cộng dồn.
    setSeed(randomAttemptSeed());
    setStageIdx(0);
    setSelectedAction(Array(questionCount).fill(null));
    setSelectedWhy(Array(questionCount).fill(null));
    setCheckedStages(Array(questionCount).fill(false));
    setShowSummary(false);
    setLives(3);
    setSceneImgError(false);
    setCopyStatus(null);
    setMarkToast(null);
  };

  useEffect(() => {
    if (!open || !assignment) return;
    resetAttempt(assignment.questions.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, assignment?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    setSceneImgError(false);
  }, [stageIdx]);

  const currentQuestion = assignment?.questions[stageIdx] ?? null;

  const questionCount = assignment?.questions.length ?? 0;
  // Vị trí đáp án đúng xáo độc lập từng câu, hai tầng độc lập nhau
  // (hạt giống tầng lý do khác tầng hành động, không ép dãy khác nhau).
  const actionTargets = useMemo(
    () => independentTargetPositions(questionCount, seed),
    [questionCount, seed]
  );
  const whyTargets = useMemo(
    () => independentTargetPositions(questionCount, seed ^ 0x5bd1e995),
    [questionCount, seed]
  );

  const optionOrder = useMemo(() => {
    if (!currentQuestion) return [];
    return buildDisplayOrder(
      currentQuestion.visualOptions.length,
      currentQuestion.correctIndex,
      actionTargets[stageIdx] ?? 0,
      seed ^ Math.imul(stageIdx + 1, 0x85ebca6b)
    );
  }, [currentQuestion, seed, stageIdx, actionTargets]);

  const whyOrder = useMemo(() => {
    if (!currentQuestion) return [];
    return buildDisplayOrder(
      currentQuestion.whyOptions.length,
      currentQuestion.correctWhyIndex,
      whyTargets[stageIdx] ?? 0,
      (seed ^ 0x5bd1e995) ^ Math.imul(stageIdx + 1, 0xc2b2ae35)
    );
  }, [currentQuestion, seed, stageIdx, whyTargets]);

  const rankedLandmarks = useMemo(() => {
    if (!assignment) return [];
    const recommended = landmarks.filter((lm) => assignment.recommendedBackupIds.includes(lm.id));
    const pool = recommended.length > 0 ? recommended : landmarks;
    if (!studentPos || !isSimPosition) {
      return pool.map((landmark) => ({ landmark, distanceM: null as number | null, compassText: '' }));
    }
    return findNearestSafeLandmarks(studentPos, pool).map((r) => ({
      landmark: r.landmark,
      distanceM: r.distanceM,
      compassText: r.compassText,
    }));
  }, [assignment, landmarks, studentPos, isSimPosition]);

  // Điểm hiển thị chỉ từ màn đã "Kiểm tra" — chọn/dò trước đó điểm không đổi.
  const checkedResult = useMemo(() => {
    if (!assignment) {
      return { score: 0, total: 0, points: 0, maxPoints: 0, stars: 0, passed: false, allAnswered: false, whyCorrectCount: 0 };
    }
    return scoreCheckedStages(assignment.questions, selectedAction, selectedWhy, checkedStages);
  }, [assignment, selectedAction, selectedWhy, checkedStages]);

  if (!open || !assignment) return null;

  const stageAction = selectedAction[stageIdx] ?? null;
  const stageWhy = selectedWhy[stageIdx] ?? null;
  const stageChecked = checkedStages[stageIdx] ?? false;

  const handleSelectAction = (origIdx: number) => {
    // Chọn hành động là khóa ngay khi sang tầng lý do; đã thấy kết quả càng
    // không đổi được. Muốn làm lại phải chơi lượt mới từ đầu.
    if (stageChecked || stageAction !== null) return;
    setSelectedAction((prev) => {
      const next = [...prev];
      next[stageIdx] = origIdx;
      return next;
    });
  };

  const handleSelectWhy = (origIdx: number) => {
    if (stageChecked) return;
    setSelectedWhy((prev) => {
      const next = [...prev];
      next[stageIdx] = origIdx;
      return next;
    });
  };

  const handleCheckStage = () => {
    if (!currentQuestion || stageAction === null || stageWhy === null || stageChecked) return;
    const actionOk = stageAction === currentQuestion.correctIndex;
    const whyOk = stageWhy === currentQuestion.correctWhyIndex;
    setCheckedStages((prev) => {
      const next = [...prev];
      next[stageIdx] = true;
      return next;
    });
    if (actionOk && whyOk) {
      if (!muted) playGameSound('correct');
    } else if (actionOk) {
      if (!muted) playGameSound('correct');
    } else {
      if (!muted) playGameSound('wrong');
      setLives((l) => Math.max(0, l - 1));
    }
  };

  const handleAdvance = () => {
    if (stageIdx < assignment.questions.length - 1) {
      setStageIdx((i) => i + 1);
    } else {
      const finalScore = scoreCheckedStages(assignment.questions, selectedAction, selectedWhy, checkedStages);
      if (!muted) playGameSound('win');
      setShowSummary(true);
      onComplete({
        assignmentId: assignment.id,
        completed: true,
        score: finalScore.score,
        total: finalScore.total,
        points: finalScore.points,
        stars: finalScore.stars,
        markedAtMs: progress?.markedAtMs,
        completedAtMs: Date.now(),
        selectedAnswers: selectedAction.map((v) => v ?? -1),
        selectedWhyAnswers: selectedWhy.map((v) => v ?? -1),
      });
    }
  };

  const handleReplay = () => {
    resetAttempt(assignment.questions.length);
  };

  const handleMarkLocal = () => {
    onMarkAssigned(assignment.id);
    setMarkToast('Đã đánh dấu giao bài trên máy này (mô phỏng) — chưa gửi tới học sinh.');
  };

  const handleCopyContent = async () => {
    const lines = [
      '[MÔ PHỎNG HỌC TẬP — chưa gửi tự động]',
      assignment.title,
      `Neo SGK: ${assignment.sgkAnchor}`,
      `Bối cảnh: ${assignment.contextLocation}`,
      '',
      ...assignment.questions.map((q, i) =>
        [
          `Câu ${i + 1} (${q.conceptLabel}): ${q.prompt}`,
          ...q.visualOptions.map((o, j) => `  - ${String.fromCharCode(65 + j)}. ${o.label} (${o.costTag})`),
          `  Vì sao: ${q.whyPrompt}`,
          '',
        ].join('\n')
      ),
      'Lưu ý: Điểm dự phòng trong ứng dụng là MINH HỌA — chưa kiểm chứng. Hỏi thầy cô/chính quyền địa phương điểm trú thật.',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopyStatus({ kind: 'ok', text: 'Đã sao chép nội dung bài tập vào bộ nhớ tạm.' });
    } catch {
      setCopyStatus({ kind: 'err', text: 'Không sao chép tự động được trên trình duyệt này. Vui lòng thử lại hoặc chép tay.' });
    }
  };

  const isActionCorrect = currentQuestion && stageChecked && stageAction === currentQuestion.correctIndex;
  const isWhyCorrect = currentQuestion && stageChecked && stageWhy === currentQuestion.correctWhyIndex;
  const markedTime = progress?.markedAtMs
    ? new Date(progress.markedAtMs).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/65 p-2 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={assignment.title}
    >
      <div className="flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Game HUD */}
        <header className="flex flex-col gap-2 border-b border-slate-200 bg-slate-900 px-3.5 py-2.5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start justify-between gap-2 sm:block sm:min-w-0">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                Mô phỏng học tập · {assignment.badgeTitle}
              </p>
              <h2 className="break-words text-sm font-bold leading-snug sm:text-base">{assignment.title}</h2>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng trò chơi tình huống"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Lives */}
            <div className="flex items-center gap-0.5 rounded-lg bg-white/10 px-2 py-1" title="Lượt giữ tim">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition-transform ${
                    i < lives ? 'fill-rose-400 text-rose-400' : 'text-slate-500'
                  }`}
                />
              ))}
            </div>

            {/* Points */}
            <div className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-xs font-bold tabular-nums text-amber-200">
              {checkedResult.points}/{assignment.questions.length * 100} điểm
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
              className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 sm:flex"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trò chơi tình huống"
              className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 sm:flex"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Stage dots */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-600 sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {assignment.questions.map((q, idx) => {
              const checked = checkedStages[idx];
              const ok = checked && selectedAction[idx] === q.correctIndex;
              const bothOk = ok && selectedWhy[idx] === q.correctWhyIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    if (showSummary || idx <= stageIdx || checkedStages[idx - 1]) {
                      setShowSummary(false);
                      setStageIdx(idx);
                    }
                  }}
                  aria-label={`Tình huống ${idx + 1}: ${q.conceptLabel}`}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 break-words rounded-full px-2.5 py-1 text-center text-xs font-semibold transition ${
                    !showSummary && idx === stageIdx
                      ? 'bg-slate-900 text-white'
                      : bothOk
                      ? 'bg-emerald-100 text-emerald-800'
                      : ok
                      ? 'bg-amber-100 text-amber-800'
                      : checked
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  <span>{idx + 1}</span>
                  <span className="hidden sm:inline">{q.conceptLabel}</span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-slate-500">
            {showSummary ? 'Tổng kết' : `Màn ${stageIdx + 1}/${assignment.questions.length}`}
          </span>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 sm:px-5 sm:py-4">
          {!showSummary && currentQuestion ? (
            <div className="space-y-4">
              {/* Scene Illustration Header (flat vector + manifest caption/alt) */}
              {(() => {
                const artId = currentQuestion.sceneArtId ?? 'scene-prov-ls';
                const meta = IMAGE_MANIFEST_BY_ID[artId];
                // Trước "Kiểm tra": alt/caption trung tính, không lộ hành động
                // đúng. Sau khi kiểm tra mới hiện alt/caption đầy đủ của manifest.
                const altText = stageChecked
                  ? meta?.alt ?? currentQuestion.sceneAlt
                  : `Minh họa tình huống ${currentQuestion.conceptLabel.toLowerCase()} — không phải hiện trường thật.`;
                const captionText = stageChecked
                  ? meta?.caption ?? 'Minh họa học tập — không phải hiện trường thật.'
                  : 'Minh họa học tập — không phải hiện trường thật.';
                return (
                  <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                    <div className="relative aspect-[16/9] max-h-48 w-full bg-slate-100">
                      {!sceneImgError ? (
                        <SceneIllustration artId={artId} alt={altText} className="h-full w-full" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-slate-600">
                          {altText}
                        </div>
                      )}
                      <span className="absolute left-2.5 top-2.5 rounded bg-slate-900/85 px-2 py-0.5 text-xs font-bold text-amber-300">
                        {currentQuestion.sceneBadge}
                      </span>
                    </div>
                    <figcaption className="border-t border-slate-200 px-3 py-1.5 text-xs text-slate-600">
                      {captionText}
                    </figcaption>
                    <div className="border-t border-slate-200 bg-white px-3.5 py-2.5">
                      {currentQuestion.clueChips && currentQuestion.clueChips.length > 0 && (
                        <div className="mb-1.5 flex flex-wrap gap-1.5" aria-label="Dấu hiệu tình huống">
                          {currentQuestion.clueChips.map((chip) => (
                            <span
                              key={chip}
                              className="inline-flex items-center rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-900"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-sm font-bold text-slate-900 sm:text-base">{currentQuestion.prompt}</p>
                    </div>
                  </figure>
                );
              })()}

              {/* Step A: Picture Choice Cards */}
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    Bước 1 · Chọn hình hành động em muốn làm
                  </h3>
                  <span className="text-xs text-slate-500">
                    {stageAction === null
                      ? 'Chọn là khóa hành động, rồi chọn lý do'
                      : 'Đã khóa hành động — chọn lý do rồi bấm Kiểm tra'}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {optionOrder.map((origIdx, displayIdx) => {
                    const opt = currentQuestion.visualOptions[origIdx];
                    const isPicked = stageAction === origIdx;
                    const isCorrectOpt = origIdx === currentQuestion.correctIndex;

                    let cardStyle = 'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50';
                    let badgeNode: React.ReactNode = null;
                    if (stageChecked) {
                      if (isCorrectOpt) {
                        cardStyle = 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-200 card-pop';
                        badgeNode = (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-700 px-1.5 py-0.5 text-xs font-bold text-white">
                            <CheckCircle2 className="h-3 w-3" /> Đúng
                          </span>
                        );
                      } else if (isPicked && !isCorrectOpt) {
                        cardStyle = 'border-rose-500 bg-rose-50 ring-2 ring-rose-200 card-shake';
                        badgeNode = (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-1.5 py-0.5 text-xs font-bold text-white">
                            <XCircle className="h-3 w-3" /> Rủi ro
                          </span>
                        );
                      } else {
                        cardStyle = 'border-slate-200 bg-slate-50 opacity-65';
                      }
                    } else if (isPicked) {
                      cardStyle = 'border-teal-700 bg-teal-50/70 ring-2 ring-teal-200';
                    }

                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={stageChecked || stageAction !== null}
                        aria-pressed={isPicked}
                        onClick={() => handleSelectAction(origIdx)}
                        className={`group flex min-h-[44px] min-w-[44px] flex-col overflow-hidden rounded-2xl border p-2 text-left transition focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-default ${cardStyle}`}
                      >
                        <div className="relative">
                          <ScenarioChoiceArt artKind={opt.artKind} imageUrl={opt.imageUrl} alt={opt.label} />
                          <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-xs font-bold text-white">
                            {String.fromCharCode(65 + displayIdx)}
                          </span>
                          {badgeNode && <div className="absolute right-2 top-2">{badgeNode}</div>}
                        </div>
                        <div className="mt-2 px-1 pb-0.5">
                          <p className="text-sm font-bold leading-snug text-slate-900">{opt.label}</p>
                          {stageChecked && opt.costTag && (
                            <p className="mt-0.5 text-xs font-medium text-slate-600">{opt.costTag}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step B: Two-tier Why Prompt */}
              {(stageAction !== null || stageChecked) && (
                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                    Bước 2 · {currentQuestion.whyPrompt}
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {whyOrder.map((origIdx) => {
                      const text = currentQuestion.whyOptions[origIdx];
                      const isPicked = stageWhy === origIdx;
                      const isCorrect = origIdx === currentQuestion.correctWhyIndex;
                      let cls = 'border-slate-200 bg-white text-slate-800 hover:border-slate-400';
                      if (stageChecked) {
                        if (isCorrect) cls = 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-950';
                        else if (isPicked && !isCorrect) cls = 'border-rose-500 bg-rose-50 text-rose-900';
                        else cls = 'border-slate-200 bg-white text-slate-500 opacity-70';
                      } else if (isPicked) {
                        cls = 'border-teal-700 bg-teal-50 font-semibold text-teal-950 ring-1 ring-teal-300';
                      }
                      return (
                        <button
                          key={origIdx}
                          type="button"
                          disabled={stageChecked}
                          aria-pressed={isPicked}
                          onClick={() => handleSelectWhy(origIdx)}
                          className={`min-h-[44px] min-w-[44px] break-words rounded-xl border px-3 py-2 text-left text-xs leading-snug transition sm:text-sm ${cls}`}
                        >
                          {text}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Feedback Callout */}
              {stageChecked && (
                <div
                  role="status"
                  className={`rounded-2xl border p-3.5 text-sm ${
                    isActionCorrect && isWhyCorrect
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : isActionCorrect
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-rose-300 bg-rose-50 text-rose-950'
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      {isActionCorrect && isWhyCorrect
                        ? 'Đúng cả hai (+100 điểm)'
                        : isActionCorrect
                        ? 'Đúng hành động (+50 điểm)'
                        : 'Cần xem lại (0 điểm)'}
                    </span>
                  </div>
                  {(currentQuestion.whyExplain || currentQuestion.doNow) && (
                    <div className="mb-1.5 space-y-0.5 text-xs sm:text-sm">
                      {currentQuestion.whyExplain && (
                        <p><strong>Vì sao:</strong> {currentQuestion.whyExplain}</p>
                      )}
                      {currentQuestion.doNow && (
                        <p><strong>Làm ngay:</strong> {currentQuestion.doNow}</p>
                      )}
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-slate-700">{currentQuestion.explanation}</p>
                  {!isActionCorrect && stageAction !== null && currentQuestion.wrongCostNotes[stageAction] && (
                    <p className="mt-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs font-medium text-rose-900">
                      Nếu chọn nhầm: {currentQuestion.wrongCostNotes[stageAction]}
                    </p>
                  )}
                </div>
              )}

              {/* Grounding & Local Context Strip */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600">
                <p className="flex items-start gap-1.5">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span>
                    <strong className="text-slate-800">Tình huống minh họa địa phương (không phải sự kiện đã kiểm chứng):</strong>{' '}
                    {assignment.realEventNote}
                  </span>
                </p>
                <p className="mt-1 flex items-start gap-1.5 text-slate-600">
                  <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span>Neo bài học: {assignment.sgkAnchor}</span>
                </p>
              </div>
            </div>
          ) : (
            /* Victory / Summary Screen */
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-teal-950 p-5 text-center text-white">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                  <Award className="h-7 w-7" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Hoàn thành mô phỏng · {assignment.badgeTitle}
                </p>
                <div className="my-2 flex items-center justify-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <Star
                      key={i}
                      className={`h-8 w-8 ${
                        i < checkedResult.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-2xl font-bold tabular-nums">
                  {checkedResult.points}/{checkedResult.maxPoints} điểm
                </p>
                <p className="mt-1 text-xs text-slate-200">
                  Đúng hành động: {checkedResult.score}/{checkedResult.total} màn · Đúng cả lý do: {checkedResult.whyCorrectCount}/{checkedResult.total} màn
                </p>
              </div>

              {/* Learning Objectives */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                  Mục tiêu bài học & neo SGK
                </h3>
                <p className="mb-2 text-xs font-medium text-slate-700">{assignment.sgkAnchor}</p>
                <ul className="space-y-1 text-xs text-slate-600">
                  {assignment.learningObjectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Illustrative Backup Landmarks */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3.5">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
                      {LANDMARK_NAME_STANDARD} · {LANDMARK_CHIP_STANDARD}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Hỏi thầy cô và chính quyền vị trí tập trung thật trước khi áp dụng.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {rankedLandmarks.map(({ landmark, distanceM, compassText }) => (
                    <div key={landmark.id} className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1 font-semibold text-slate-800">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          <span>{LANDMARK_NAME_STANDARD}</span>
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                          {LANDMARK_CHIP_STANDARD}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-slate-600">{landmark.roleNote}</p>
                      {distanceM !== null && (
                        <p className="mt-1.5 text-xs font-medium tabular-nums text-slate-700">
                          Từ điểm mô phỏng: cách ~{formatDistanceVi(distanceM)} hướng {compassText}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Teacher Local Mark & Clipboard */}
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleMarkLocal}
                  className="inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center gap-2 break-words rounded-xl bg-slate-900 px-4 py-2 text-center text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Send className="h-4 w-4" />
                  Đánh dấu giao bài (mô phỏng)
                </button>
                <button
                  type="button"
                  onClick={handleCopyContent}
                  className="inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center gap-2 break-words rounded-xl border border-slate-300 bg-white px-4 py-2 text-center text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <ClipboardCopy className="h-4 w-4" />
                  Sao chép nội dung bài tập
                </button>
              </div>

              {(markToast || markedTime) && (
                <p role="status" className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
                  {markToast ?? `Đã đánh dấu giao bài trên máy này lúc ${markedTime} (mô phỏng) — chưa gửi tới học sinh.`}
                </p>
              )}
              {copyStatus && (
                <p
                  role="status"
                  className={`rounded-lg px-3 py-2 text-xs ${
                    copyStatus.kind === 'ok' ? 'bg-teal-50 text-teal-900' : 'bg-rose-50 text-rose-900'
                  }`}
                >
                  {copyStatus.text}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Bottom Footer Actions */}
        <footer className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3.5 py-2.5 sm:px-5">
          {!showSummary && currentQuestion ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] break-words rounded-xl px-3 text-center text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Đóng
              </button>

              {!stageChecked ? (
                <button
                  type="button"
                  disabled={stageAction === null || stageWhy === null}
                  onClick={handleCheckStage}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 break-words rounded-xl bg-teal-700 px-5 py-2 text-center text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Kiểm tra lựa chọn
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 break-words rounded-xl bg-slate-900 px-5 py-2 text-center text-sm font-bold text-white shadow-sm hover:bg-slate-800"
                >
                  <span>
                    {stageIdx < assignment.questions.length - 1
                      ? 'Tình huống tiếp theo'
                      : 'Xem tổng kết & Huy hiệu'}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 break-words rounded-xl border border-slate-300 bg-white px-4 py-2 text-center text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Chơi lại (đổi vị trí thẻ)
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] break-words rounded-xl bg-teal-700 px-5 py-2 text-center text-sm font-bold text-white hover:bg-teal-800"
              >
                Xong
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
};

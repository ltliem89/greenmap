import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, MapPin, Send, ShieldCheck, X, XCircle } from 'lucide-react';
import { findNearestSafeLandmarks, scoreAssignment } from '../lib/weatherAndRisk';
import { formatDistanceVi } from '../lib/geo';
import type { AssignmentProgress, EducationalAssignment, LatLng, SafeLandmark } from '../types';

interface AssignmentModalProps {
  open: boolean;
  assignment: EducationalAssignment | null;
  landmarks: SafeLandmark[];
  studentPos: LatLng | null;
  provinceAccent?: string;
  existingProgress?: AssignmentProgress;
  onSaveProgress: (progress: AssignmentProgress) => void;
  onSendToStudent: (assignmentId: string, shareText: string) => void;
  onClose: () => void;
}

export function AssignmentModal({
  open,
  assignment,
  landmarks,
  studentPos,
  provinceAccent = '#1e6b3a',
  existingProgress,
  onSaveProgress,
  onSendToStudent,
  onClose,
}: AssignmentModalProps) {
  const [selected, setSelected] = useState<Array<number | null>>(() =>
    assignment ? assignment.questions.map((_, i) => existingProgress?.selectedAnswers?.[i] ?? null) : []
  );
  const [submitted, setSubmitted] = useState(Boolean(existingProgress?.completed));
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // Keep local state in sync when modal switches assignment
  const key = assignment?.id ?? '';
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setSelected(
      assignment ? assignment.questions.map((_, i) => existingProgress?.selectedAnswers?.[i] ?? null) : []
    );
    setSubmitted(Boolean(existingProgress?.completed));
    setCopiedNotice(null);
  }

  const backupLandmarks = useMemo(() => {
    if (!assignment) return [];
    const subset = landmarks.filter((lm) => assignment.recommendedBackupIds.includes(lm.id));
    if (studentPos) return findNearestSafeLandmarks(studentPos, subset);
    return subset.map((lm) => ({ landmark: lm, distanceM: Infinity, bearingDeg: null, compassText: '—' }));
  }, [assignment, landmarks, studentPos]);

  if (!open || !assignment) return null;

  const result = scoreAssignment(assignment.questions, selected);

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    setSelected((prev) => {
      const next = [...prev];
      next[qIdx] = optIdx;
      return next;
    });
  };

  const handleSubmit = () => {
    if (!result.allAnswered) return;
    setSubmitted(true);
    onSaveProgress({
      assignmentId: assignment.id,
      completed: true,
      score: result.score,
      total: result.total,
      sentAtMs: existingProgress?.sentAtMs,
      completedAtMs: Date.now(),
      selectedAnswers: selected.map((v) => v ?? -1),
    });
  };

  const handleRetry = () => {
    setSelected(assignment.questions.map(() => null));
    setSubmitted(false);
  };

  const handleSendClick = async () => {
    const landmarkNames = backupLandmarks.map((b) => `- ${b.landmark.name}`).join('\n');
    const shareText = `[GreenMap Bài tập dự phòng sạt lở định kỳ]\n${assignment.title}\nBối cảnh: ${assignment.contextLocation}\nĐịa điểm dự phòng lân cận:\n${landmarkNames}\nEm hãy mở ứng dụng GreenMap để trả lời ${assignment.questions.length} câu hỏi tình huống và lập phương án an toàn.`;
    onSendToStudent(assignment.id, shareText);
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedNotice('Đã gửi vào danh sách bài tập của học sinh & sao chép nội dung để gửi Zalo/nhóm lớp.');
    } catch {
      setCopiedNotice('Đã gửi bài tập vào thông báo học sinh trên ứng dụng.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1300] bg-[#2b1a0c]/55 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
    >
      <div className="bg-[#fffdf7] border-2 rounded-2xl max-w-3xl w-full max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden" style={{ borderColor: provinceAccent }}>
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#efe3cc] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: provinceAccent }}>
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Bài tập tình huống · Vùng sạt lở định kỳ</span>
            </p>
            <h2 id="assignment-modal-title" className="text-lg sm:text-xl font-extrabold text-[#4a2c14] mt-1 leading-snug">
              {assignment.title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#6b4423] leading-relaxed">
              {assignment.recurrenceSchedule} · {assignment.contextLocation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài tập tình huống"
            className="w-9 h-9 rounded-full hover:bg-[#f5ebd9] flex items-center justify-center text-[#6b4423] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Real event context */}
          <div className="rounded-xl bg-[#faf2e4] border border-[#e3d3b8] p-4 text-sm text-[#4a2c14] space-y-1.5">
            <p className="font-bold">Bối cảnh thực tế địa phương:</p>
            <p className="leading-relaxed text-[#6b4423]">{assignment.realEventNote}</p>
          </div>

          {/* Nearby local backup safe places */}
          <div>
            <h3 className="text-sm font-extrabold text-[#1e6b3a] flex items-center gap-1.5 mb-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Địa điểm dự phòng lân cận tại địa phương
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {backupLandmarks.map(({ landmark, distanceM, compassText }) => (
                <div
                  key={landmark.id}
                  className="rounded-xl bg-[#f1f8f2] border border-[#c6e0cb] p-3 text-xs leading-snug"
                >
                  <p className="font-bold text-[#1e6b3a] flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{landmark.name}</span>
                  </p>
                  {Number.isFinite(distanceM) && (
                    <p className="mt-1 font-mono font-semibold text-[#1e4d2b] tabular-nums">
                      Cách ~{formatDistanceVi(distanceM)} · hướng {compassText}
                    </p>
                  )}
                  <p className="mt-1 text-[#3d5a43]">{landmark.roleNote}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-[#4a2c14]">
              Câu hỏi xử lý tình huống ({assignment.questions.length} câu)
            </h3>
            {assignment.questions.map((q, qIdx) => {
              const userChoice = selected[qIdx];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <fieldset
                  key={q.id}
                  className="rounded-xl border border-[#e3d3b8] bg-white p-4 space-y-2.5"
                >
                  <legend className="text-sm font-bold text-[#4a2c14] leading-snug px-1">
                    Câu {qIdx + 1}: {q.prompt}
                  </legend>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = userChoice === optIdx;
                      let btnStyle = 'border-[#dfd0b6] bg-[#fffdf7] text-[#4a2c14] hover:bg-[#faf2e4]';
                      if (submitted) {
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'border-[#1e6b3a] bg-[#eaf4ec] text-[#144727] font-semibold';
                        } else if (picked && optIdx !== q.correctIndex) {
                          btnStyle = 'border-[#c40000] bg-[#fff1f1] text-[#7f1d1d]';
                        } else {
                          btnStyle = 'border-[#e8dfd0] bg-white text-[#7c6652] opacity-75';
                        }
                      } else if (picked) {
                        btnStyle = 'border-[#1e6b3a] bg-[#eaf4ec] text-[#144727] font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border-2 text-sm leading-snug transition-colors cursor-pointer ${btnStyle}`}
                        >
                          <span className="font-bold mr-1.5">{String.fromCharCode(65 + optIdx)}. </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div
                      className={`mt-2 rounded-lg p-3 text-xs leading-relaxed flex items-start gap-2 ${
                        isCorrect
                          ? 'bg-[#eaf4ec] text-[#144727]'
                          : 'bg-[#fff4e8] text-[#7c2d12]'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        <strong>{isCorrect ? 'Chính xác! ' : 'Ghi nhớ: '}</strong>
                        {q.explanation}
                      </span>
                    </div>
                  )}
                </fieldset>
              );
            })}
          </div>

          {submitted && (
            <div className="rounded-xl p-4 bg-[#eaf4ec] border border-[#1e6b3a] text-[#144727] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-extrabold tabular-nums">
                  Kết quả: {result.score}/{result.total} câu đúng
                </p>
                <p className="text-xs mt-0.5">
                  {result.passed
                    ? 'Em đã nắm vững phương án ứng phó và địa điểm dự phòng tại địa phương.'
                    : 'Hãy xem lại phần giải thích và thử lại để nắm chắc cách tự bảo vệ.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-white border border-[#1e6b3a] text-[#1e6b3a] text-sm font-semibold hover:bg-[#f4fbf5] cursor-pointer"
              >
                Làm lại
              </button>
            </div>
          )}

          {copiedNotice && (
            <p className="text-xs font-semibold text-[#1e6b3a] bg-[#eaf4ec] border border-[#b7d6be] rounded-lg px-3 py-2" role="status">
              {copiedNotice}
            </p>
          )}

          <p className="text-[11px] text-[#7c6652] italic">
            {assignment.sourceNote} Địa điểm dự phòng trên bản đồ là vị trí minh họa mang tính giáo dục để học sinh thực hành lập kế hoạch cùng thầy cô và gia đình.
          </p>
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-5 border-t border-[#efe3cc] bg-[#faf5ea] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSendClick}
            className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#1e6b3a] bg-white text-[#1e6b3a] text-sm font-bold hover:bg-[#eaf4ec] inline-flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            Gửi bài tập cho học sinh
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#d6c2a1] bg-white text-[#4a2c14] text-sm font-semibold hover:bg-white/70 cursor-pointer"
            >
              Đóng
            </button>
            {!submitted && (
              <button
                type="button"
                disabled={!result.allAnswered}
                onClick={handleSubmit}
                style={{ backgroundColor: provinceAccent }}
                className="min-h-[44px] px-5 py-2 rounded-xl text-white text-sm font-bold hover:brightness-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Nộp bài &amp; xem đáp án
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

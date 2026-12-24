import { ArrowLeft, Award, Clock, Map as MapIcon, Play } from 'lucide-react';
import type { GameLesson } from '../gameTypes';
import type { GameProgress } from '../progress';
import { SELF_CHECK_SCORE_LABEL } from '../scoreLabel';
import { SceneStage } from './SceneStage';
import './game.css';

/**
 * Hub bài học theo tỉnh: thẻ bài có cảnh mini, độ khó, thời lượng,
 * sao/huy hiệu đã đạt và nút Chơi. Nhãn MÔ PHỎNG HỌC TẬP + CHƯA ĐO luôn thấy,
 * kèm nhãn điểm/sao/huy hiệu chỉ để tự kiểm tra, tự luyện (không xếp hạng,
 * không phải điểm chính thức).
 */

export interface LessonHubProps {
  provinceName: string;
  lessons: GameLesson[];
  progress: GameProgress;
  onPlay: (lessonId: string) => void;
  onOpenMap: () => void;
  onBack: () => void;
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Dễ',
  2: 'Vừa',
  3: 'Khó',
};

function DifficultyDots({ difficulty }: { difficulty: number }) {
  const level = Math.min(3, Math.max(1, Math.round(difficulty)));
  const dots = '●'.repeat(level) + '○'.repeat(3 - level);
  return (
    <span
      className="gm-game-card-meta-item"
      aria-label={`Độ khó ${level}/3 (${DIFFICULTY_LABELS[level]})`}
    >
      <span className="gm-game-difficulty-dots" aria-hidden="true">
        {dots}
      </span>
      <span aria-hidden="true">{DIFFICULTY_LABELS[level]}</span>
    </span>
  );
}

function Stars({ earned }: { earned: number }) {
  const count = Math.min(3, Math.max(0, Math.round(earned)));
  return (
    <span className="gm-game-stars" aria-label={`Đã đạt ${count} trên 3 sao`}>
      <span aria-hidden="true">
        <span className="gm-game-stars-earned">{'★'.repeat(count)}</span>
        <span className="gm-game-stars-empty">{'☆'.repeat(3 - count)}</span>
      </span>
      <span className="gm-game-stars-text" aria-hidden="true">
        {count > 0 ? `${count}/3 sao` : 'Chưa chơi'}
      </span>
    </span>
  );
}

export function LessonHub({
  provinceName,
  lessons,
  progress,
  onPlay,
  onOpenMap,
  onBack,
}: LessonHubProps) {
  const totalStars = lessons.reduce(
    (sum, lesson) => sum + Math.min(3, Math.max(0, progress[lesson.id]?.bestStars ?? 0)),
    0,
  );
  const maxStars = lessons.length * 3;

  return (
    <main className="gm-game-root gm-game-hub">
      <header className="gm-game-hub-header">
        <div className="gm-game-hub-topbar">
          <button
            type="button"
            className="gm-game-btn gm-game-btn-quiet"
            onClick={onBack}
            aria-label="Quay lại chọn tỉnh"
          >
            <ArrowLeft className="gm-game-btn-icon" aria-hidden="true" />
            Quay lại chọn tỉnh
          </button>
        </div>
        <h1 className="gm-game-hub-title">Bài học &amp; game — {provinceName}</h1>
        <p className="gm-game-hub-subtitle">
          Mỗi bài là một game ngắn: quan sát cảnh, tìm dấu hiệu, dự đoán, quyết định rồi xem
          hậu quả và giải thích.
        </p>
        <div className="gm-game-sim-labels">
          <span className="gm-game-sim-badge">MÔ PHỎNG HỌC TẬP</span>
          <span className="gm-game-sim-note">Hiệu quả học tập CHƯA ĐO</span>
        </div>
        <p className="gm-game-score-label">{SELF_CHECK_SCORE_LABEL}</p>
        <div className="gm-game-hub-actions">
          <button
            type="button"
            className="gm-game-btn"
            onClick={onOpenMap}
            aria-label={`Mở bản đồ mô phỏng tỉnh ${provinceName}`}
          >
            <MapIcon className="gm-game-btn-icon" aria-hidden="true" />
            Bản đồ mô phỏng tỉnh
          </button>
        </div>
      </header>

      {lessons.length > 0 ? (
        <p className="gm-game-hub-summary">
          {lessons.length} bài học tại {provinceName} · Đã đạt {totalStars}/{maxStars} sao
          tự luyện (tự ghi trên máy này)
        </p>
      ) : null}

      {lessons.length === 0 ? (
        <p className="gm-game-hub-empty">
          Tỉnh này chưa có bài học trong bản hiện tại. Em có thể quay lại chọn tỉnh khác hoặc
          mở bản đồ mô phỏng tỉnh.
        </p>
      ) : (
        <ul className="gm-game-hub-grid">
          {lessons.map((lesson) => {
            const lessonProgress = progress[lesson.id];
            const badgeTitle = lessonProgress?.badgeTitle;
            return (
              <li key={lesson.id} className="gm-game-card">
                <div className="gm-game-card-scene" aria-hidden="true">
                  <SceneStage
                    hazard={lesson.hazard}
                    provinceName={lesson.provinceName || provinceName}
                    intensity={0.45}
                    mini
                    hotspots={[]}
                    caption=""
                  />
                </div>
                <p className="gm-game-card-lesson">{lesson.lessonTitle}</p>
                <h2 className="gm-game-card-title">{lesson.title}</h2>
                <p className="gm-game-card-meta">
                  <DifficultyDots difficulty={lesson.difficulty} />
                  <span
                    className="gm-game-card-meta-item"
                    aria-label={`Thời lượng khoảng ${lesson.durationMin} phút`}
                  >
                    <Clock className="gm-game-btn-icon" aria-hidden="true" />
                    <span aria-hidden="true">Khoảng {lesson.durationMin} phút</span>
                  </span>
                </p>
                <Stars earned={lessonProgress?.bestStars ?? 0} />
                {badgeTitle ? (
                  <span className="gm-game-card-badge">
                    <Award className="gm-game-btn-icon" aria-hidden="true" />
                    Huy hiệu: {badgeTitle}
                  </span>
                ) : null}
                <div className="gm-game-card-spacer" />
                <button
                  type="button"
                  className="gm-game-btn gm-game-btn-block"
                  onClick={() => onPlay(lesson.id)}
                  aria-label={`Chơi bài ${lesson.title} (${lesson.lessonTitle})`}
                >
                  <Play className="gm-game-btn-icon" aria-hidden="true" />
                  Chơi
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

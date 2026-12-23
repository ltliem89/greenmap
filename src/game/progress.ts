import type { GameResult } from './gameTypes';

// Tiến độ game lưu local, khóa riêng tách khỏi tiến độ bài tập cũ.
// Không lưu vị trí/tên/lớp, không gửi server.

export const GAME_PROGRESS_KEY = 'greenmap_game_progress_v1';

export interface LessonProgress {
  bestScore: number;
  bestStars: number;
  plays: number;
  lastPlayedAt: string | null;
  badgeTitle: string | null;
}

export type GameProgress = Record<string, LessonProgress>;

type ReadStorage = Pick<Storage, 'getItem'>;
type WriteStorage = Pick<Storage, 'setItem'>;

function defaultStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function sanitizeEntry(raw: unknown): LessonProgress | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const finiteOr = (v: unknown, fallback: number): number =>
    typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return {
    bestScore: Math.min(100, Math.max(0, finiteOr(r.bestScore, 0))),
    bestStars: Math.min(3, Math.max(0, Math.round(finiteOr(r.bestStars, 0)))),
    plays: Math.max(0, Math.round(finiteOr(r.plays, 0))),
    lastPlayedAt: typeof r.lastPlayedAt === 'string' ? r.lastPlayedAt : null,
    badgeTitle: typeof r.badgeTitle === 'string' ? r.badgeTitle : null,
  };
}

export function loadProgress(storage?: ReadStorage): GameProgress {
  try {
    const store = storage ?? defaultStorage();
    if (!store) return {};
    const raw = store.getItem(GAME_PROGRESS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: GameProgress = {};
    for (const [lessonId, entry] of Object.entries(parsed)) {
      const clean = sanitizeEntry(entry);
      if (clean) out[lessonId] = clean;
    }
    return out;
  } catch {
    return {}; // JSON hỏng / storage bị chặn -> bắt đầu sạch, không throw
  }
}

export function saveProgress(progress: GameProgress, storage?: WriteStorage): void {
  try {
    const store = storage ?? defaultStorage();
    if (!store) return;
    store.setItem(GAME_PROGRESS_KEY, JSON.stringify(progress ?? {}));
  } catch {
    // Quota/private mode: bỏ qua, game vẫn chơi được.
  }
}

/**
 * Ghi kết quả một lượt chơi. Hàm thuần: giữ điểm/sao tốt nhất, tăng plays,
 * huy hiệu khi đạt >= 2 sao (giữ huy hiệu cũ nếu lượt sau thấp hơn).
 */
export function recordResult(
  progress: GameProgress,
  result: GameResult,
  nowIso: string
): GameProgress {
  const prev = progress?.[result.lessonId];
  const score = Number.isFinite(result.score)
    ? Math.min(100, Math.max(0, result.score))
    : 0;
  const stars = Number.isFinite(result.stars)
    ? Math.min(3, Math.max(0, Math.round(result.stars)))
    : 0;
  const entry: LessonProgress = {
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    bestStars: Math.max(prev?.bestStars ?? 0, stars),
    plays: (prev?.plays ?? 0) + 1,
    lastPlayedAt: typeof nowIso === 'string' && nowIso ? nowIso : prev?.lastPlayedAt ?? null,
    badgeTitle:
      stars >= 2 && result.badgeTitle ? result.badgeTitle : prev?.badgeTitle ?? null,
  };
  return { ...(progress ?? {}), [result.lessonId]: entry };
}

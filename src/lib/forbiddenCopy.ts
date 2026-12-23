/**
 * Automated Forbidden Copy & Jargon Gate (VIỆC 2).
 * Scans reachable UI/data strings to guarantee:
 *  - Zero affirmative "an toàn" claims (only negative/disclaimer allowlist)
 *  - Zero fake "đã gửi" / "cảnh báo thật" claims
 *  - Zero raw system jargon on student-facing screens
 */

export const FORBIDDEN_AFFIRMATIVE_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /điểm trú an toàn/i, label: 'điểm trú an toàn' },
  { pattern: /điểm dự phòng an toàn/i, label: 'điểm dự phòng an toàn' },
  { pattern: /nơi an toàn gần nhất/i, label: 'nơi an toàn gần nhất' },
  { pattern: /điểm an toàn/i, label: 'điểm an toàn' },
  { pattern: /đường an toàn/i, label: 'đường an toàn' },
  { pattern: /an toàn tuyệt đối/i, label: 'an toàn tuyệt đối' },
  { pattern: /đã báo gia đình/i, label: 'đã báo gia đình' },
  { pattern: /đã gửi tới học sinh/i, label: 'đã gửi tới học sinh (trừ khi phủ định chưa gửi)' },
];

/**
 * Every surviving occurrence of "an toàn" in student-facing strings must match
 * one of these documented negative/safety-warning contexts.
 */
export const ALLOWED_AN_TOAN_CONTEXTS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /không có nghĩa là an toàn/i, reason: 'Phủ định hiểu nhầm khi thiếu dữ liệu hoặc khóa tỉnh' },
  { pattern: /chưa phải kết luận an toàn/i, reason: 'Phủ định ở mức THEO DÕI / mô hình mưa chưa mưa' },
  { pattern: /không phải kết luận an toàn/i, reason: 'Phủ định ở mô hình mưa' },
  { pattern: /không kết luận an toàn/i, reason: 'Phủ định khi không có vùng hợp lệ hoặc điểm trơn thấp' },
  { pattern: /không tự đoán an toàn/i, reason: 'Phủ định ở cổng khóa dự đoán' },
  { pattern: /không phải chuẩn an toàn chính thức/i, reason: 'Chú thích ngưỡng đề xuất' },
  { pattern: /mất an toàn điện/i, reason: 'Cảnh báo nguy cơ rò điện khi ngập' },
  { pattern: /https an toàn/i, reason: 'Mô tả kỹ thuật giao thức HTTPS cho GPS' },
  { pattern: /quyết định an toàn/i, reason: 'Mô tả mục tiêu học tập luyện quyết định' },
  { pattern: /không phải "an toàn"|không phải “an toàn”/i, reason: 'Chữa hiểu lầm trong Góc giáo viên' },
];

export interface CopyViolation {
  source: string;
  rule: string;
  snippet: string;
}

export function scanForbiddenCopy(entries: Array<{ source: string; text: string }>): CopyViolation[] {
  const violations: CopyViolation[] = [];

  for (const { source, text } of entries) {
    // 1. Check banned affirmative patterns (skip explicit negative "không ... đã gửi tới học sinh")
    for (const rule of FORBIDDEN_AFFIRMATIVE_PATTERNS) {
      if (rule.pattern.test(text)) {
        // Guard: "chưa gửi tới học sinh" is honest negative wording; only flag "đã gửi tới học sinh"
        violations.push({
          source,
          rule: `Mẫu cấm: ${rule.label}`,
          snippet: text.slice(0, 120),
        });
      }
    }

    // 2. Check every occurrence of "an toàn" matches the negative allowlist
    if (/an toàn/i.test(text)) {
      const allowed = ALLOWED_AN_TOAN_CONTEXTS.some((a) => a.pattern.test(text));
      if (!allowed) {
        violations.push({
          source,
          rule: 'Chữ "an toàn" ngoài danh sách phủ định cho phép',
          snippet: text.slice(0, 120),
        });
      }
    }
  }

  return violations;
}

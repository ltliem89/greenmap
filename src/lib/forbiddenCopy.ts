/**
 * Automated Forbidden Copy & Jargon Gate (VIỆC 2.5).
 *  - Affirmative banned phrases = 0, even inside a negated sentence.
 *  - Every single occurrence of "an toàn" must sit inside an allowlisted
 *    negation/warning context (checked per occurrence, not per string).
 *  - "cảnh báo thật" only inside the mandatory negation
 *    "không phải cảnh báo thật" (banner exception).
 *  - No raw system jargon on student-facing screens.
 */

export const FORBIDDEN_AFFIRMATIVE_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /điểm trú an toàn/i, label: 'điểm trú an toàn' },
  { pattern: /điểm dự phòng an toàn/i, label: 'điểm dự phòng an toàn' },
  { pattern: /nơi an toàn/i, label: 'nơi an toàn' },
  { pattern: /điểm an toàn/i, label: 'điểm an toàn' },
  { pattern: /tuyến an toàn/i, label: 'tuyến an toàn' },
  { pattern: /đường an toàn/i, label: 'đường an toàn' },
  { pattern: /an toàn tuyệt đối/i, label: 'an toàn tuyệt đối' },
  { pattern: /đã báo gia đình/i, label: 'đã báo gia đình' },
  { pattern: /đã gửi/i, label: 'đã gửi' },
];

/** Mandatory negation: stripped before the "cảnh báo thật" scan. */
export const ALLOWED_CANH_BAO_THAT_NEGATION = /không phải cảnh báo thật/gi;

/**
 * Every surviving occurrence of "an toàn" must be covered by one of these
 * documented negative/warning contexts, each with its reason.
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

/** System jargon banned on student screens (VIỆC 2.4); use plain words instead. */
export const FORBIDDEN_JARGON_PATTERNS: Array<{ pattern: RegExp; label: string; useInstead: string }> = [
  { pattern: /opt-in/i, label: 'opt-in', useInstead: 'đồng ý hai phía' },
  { pattern: /cooldown/i, label: 'cooldown', useInstead: 'chờ nhắc lại' },
  { pattern: /fail-closed/i, label: 'fail-closed', useInstead: 'thiếu dữ liệu' },
  { pattern: /độ tươi/i, label: 'độ tươi', useInstead: 'tín hiệu mới/cũ' },
  { pattern: /bảo vệ chuyến đi/i, label: 'bảo vệ chuyến đi', useInstead: 'luyện tập mô phỏng' },
  { pattern: /sai số/i, label: 'sai số', useInstead: 'GPS lệch khoảng ±m' },
];

export interface CopyViolation {
  source: string;
  rule: string;
  snippet: string;
}

export function scanForbiddenCopy(entries: Array<{ source: string; text: string }>): CopyViolation[] {
  const violations: CopyViolation[] = [];

  for (const { source, text } of entries) {
    if (!text) continue;
    const snippet = text.slice(0, 120);

    // 1. Banned affirmative phrases: flagged even inside a negated sentence.
    for (const rule of FORBIDDEN_AFFIRMATIVE_PATTERNS) {
      if (rule.pattern.test(text)) {
        violations.push({ source, rule: `Mẫu cấm: ${rule.label}`, snippet });
      }
    }

    // 2. "cảnh báo thật" only inside the mandatory negation.
    const withoutNegation = text.replace(ALLOWED_CANH_BAO_THAT_NEGATION, '');
    if (/cảnh báo thật/i.test(withoutNegation)) {
      violations.push({ source, rule: 'Mẫu cấm: cảnh báo thật (ngoài phủ định bắt buộc)', snippet });
    }

    // 3. Per-occurrence "an toàn": each hit must lie inside an allowed context span.
    const allowedSpans: Array<[number, number]> = [];
    for (const allowed of ALLOWED_AN_TOAN_CONTEXTS) {
      const global = new RegExp(allowed.pattern.source, 'gi');
      for (const m of text.matchAll(global)) {
        allowedSpans.push([m.index, m.index + m[0].length]);
      }
    }
    for (const m of text.matchAll(/an toàn/gi)) {
      const covered = allowedSpans.some(([start, end]) => m.index >= start && m.index < end);
      if (!covered) {
        violations.push({
          source,
          rule: 'Chữ "an toàn" ngoài danh sách phủ định cho phép',
          snippet,
        });
      }
    }

    // 4. Student-screen jargon.
    for (const rule of FORBIDDEN_JARGON_PATTERNS) {
      if (rule.pattern.test(text)) {
        violations.push({ source, rule: `Thuật ngữ hệ thống: ${rule.label} → dùng "${rule.useInstead}"`, snippet });
      }
    }
  }

  return violations;
}

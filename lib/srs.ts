// lib/srs.ts
// Thuật toán SM-2 (SuperMemo 2) cho Spaced Repetition System
// Ref: https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-of-learning

export interface SRSCard {
  ease_factor: number;     // EF: 1.3 – 2.5+, bắt đầu 2.5
  interval_days: number;   // I: số ngày đến lần review tiếp
  repetitions: number;     // n: số lần review thành công liên tiếp
  next_review_at: Date;
  last_reviewed_at: Date | null;
}

export interface SRSResult {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: Date;
  last_reviewed_at: Date;
  is_mastered: boolean;    // EF >= 2.5 và repetitions >= 7
}

/**
 * Grade (chất lượng phản hồi):
 * 0 – Không nhớ gì (blackout)
 * 1 – Sai, nhưng nhớ ra khi thấy đáp án
 * 2 – Sai, nhưng đáp án dễ nhớ
 * 3 – Đúng, nhưng khó nhớ ra
 * 4 – Đúng, với do dự nhỏ
 * 5 – Đúng hoàn toàn, không do dự
 */
export type SRSGrade = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * Tính toán SRS theo thuật toán SM-2
 * @param card   Trạng thái thẻ hiện tại
 * @param grade  Chất lượng phản hồi (0-5)
 * @returns      Trạng thái thẻ mới sau review
 */
export function calculateSRS(card: SRSCard, grade: SRSGrade): SRSResult {
  const now = new Date();
  let { ease_factor, interval_days, repetitions } = card;

  if (grade >= 3) {
    // ─── Trả lời đúng ───
    if (repetitions === 0) {
      interval_days = 1;
    } else if (repetitions === 1) {
      interval_days = 6;
    } else {
      // I(n) = I(n-1) * EF
      interval_days = Math.round(interval_days * ease_factor);
    }
    repetitions += 1;
  } else {
    // ─── Trả lời sai → reset về đầu ───
    repetitions = 0;
    interval_days = 1;
  }

  // Cập nhật EF: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  ease_factor = ease_factor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));

  // EF tối thiểu là 1.3
  ease_factor = Math.max(1.3, parseFloat(ease_factor.toFixed(2)));

  // Tính ngày review tiếp theo
  const next_review_at = new Date(now);
  next_review_at.setDate(next_review_at.getDate() + interval_days);

  const is_mastered = ease_factor >= 2.5 && repetitions >= 7;

  return {
    ease_factor,
    interval_days,
    repetitions,
    next_review_at,
    last_reviewed_at: now,
    is_mastered,
  };
}

/** Lấy màu độ khó dựa trên EF */
export function getDifficultyColor(ease_factor: number): string {
  if (ease_factor >= 2.5) return 'text-green-500';
  if (ease_factor >= 2.0) return 'text-yellow-500';
  if (ease_factor >= 1.5) return 'text-orange-500';
  return 'text-red-500';
}

/** Tính EXP cho mỗi lần review */
export function calculateEXP(grade: SRSGrade, is_new: boolean): number {
  const base = is_new ? 10 : 5;
  const multiplier = [0, 1, 2, 3, 4, 5][grade];
  return base + multiplier * 2;
}

/** Lọc các thẻ cần review hôm nay */
export function getDueCards<T extends { next_review_at: string }>(cards: T[]): T[] {
  const now = new Date();
  return cards.filter(card => new Date(card.next_review_at) <= now);
}

/** Tính % tiến độ trong ngày */
export function getDailyProgress(reviewed: number, goal: number): number {
  return Math.min(100, Math.round((reviewed / goal) * 100));
}

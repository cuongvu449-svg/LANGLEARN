// tests/srs.test.ts
import { describe, it, expect } from 'vitest';
import { calculateSRS, getDifficultyColor, calculateEXP, getDueCards } from '../lib/srs';

const baseCard = {
  ease_factor: 2.5,
  interval_days: 1,
  repetitions: 0,
  next_review_at: new Date(),
  last_reviewed_at: null,
};

describe('SM-2 SRS Algorithm', () => {
  describe('calculateSRS - correct answers (grade >= 3)', () => {
    it('repetition 0: interval = 1 day', () => {
      const result = calculateSRS(baseCard, 4);
      expect(result.repetitions).toBe(1);
      expect(result.interval_days).toBe(1);
    });

    it('repetition 1: interval = 6 days', () => {
      const card = { ...baseCard, repetitions: 1, interval_days: 1 };
      const result = calculateSRS(card, 4);
      expect(result.interval_days).toBe(6);
      expect(result.repetitions).toBe(2);
    });

    it('repetition 2+: interval = prev * EF', () => {
      const card = { ...baseCard, repetitions: 2, interval_days: 6, ease_factor: 2.5 };
      const result = calculateSRS(card, 5);
      expect(result.interval_days).toBe(15); // 6 * 2.5 = 15
    });

    it('grade 5: EF increases', () => {
      const result = calculateSRS(baseCard, 5);
      expect(result.ease_factor).toBeGreaterThan(2.5);
    });

    it('grade 3: EF slightly decreases', () => {
      const result = calculateSRS(baseCard, 3);
      expect(result.ease_factor).toBeLessThan(2.5);
      expect(result.ease_factor).toBeGreaterThan(1.3);
    });
  });

  describe('calculateSRS - wrong answers (grade < 3)', () => {
    it('grade 0: reset repetitions and interval', () => {
      const card = { ...baseCard, repetitions: 5, interval_days: 30 };
      const result = calculateSRS(card, 0);
      expect(result.repetitions).toBe(0);
      expect(result.interval_days).toBe(1);
    });

    it('grade 2: EF decreases but stays >= 1.3', () => {
      const card = { ...baseCard, ease_factor: 1.4 };
      const result = calculateSRS(card, 0);
      expect(result.ease_factor).toBeGreaterThanOrEqual(1.3);
    });
  });

  describe('is_mastered', () => {
    it('mastered when EF >= 2.5 and repetitions >= 7', () => {
      const card = { ...baseCard, repetitions: 6, interval_days: 100, ease_factor: 2.5 };
      const result = calculateSRS(card, 5);
      expect(result.is_mastered).toBe(true);
    });

    it('not mastered when repetitions < 7', () => {
      const result = calculateSRS(baseCard, 5);
      expect(result.is_mastered).toBe(false);
    });
  });

  describe('getDifficultyColor', () => {
    it('returns green for EF >= 2.5', () => {
      expect(getDifficultyColor(2.5)).toBe('text-green-500');
    });
    it('returns red for EF < 1.5', () => {
      expect(getDifficultyColor(1.3)).toBe('text-red-500');
    });
  });

  describe('calculateEXP', () => {
    it('new card grade 5 gives more EXP', () => {
      const newExp = calculateEXP(5, true);
      const reviewExp = calculateEXP(5, false);
      expect(newExp).toBeGreaterThan(reviewExp);
    });
    it('grade 0 gives minimum EXP', () => {
      expect(calculateEXP(0, false)).toBe(5);
    });
  });

  describe('getDueCards', () => {
    it('filters cards due today or earlier', () => {
      const yesterday = new Date(Date.now() - 86400000).toISOString();
      const tomorrow  = new Date(Date.now() + 86400000).toISOString();
      const cards = [
        { next_review_at: yesterday, id: '1' },
        { next_review_at: tomorrow,  id: '2' },
      ];
      const due = getDueCards(cards);
      expect(due).toHaveLength(1);
      expect(due[0].id).toBe('1');
    });
  });
});

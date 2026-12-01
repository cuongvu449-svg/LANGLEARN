'use client';
// components/vocabulary/FlashCard.tsx
// Dynamic import – không load cho trang list, chỉ load khi review

import { useState, useOptimistic, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateSRS, calculateEXP, type SRSGrade } from '@/lib/srs';
import { toast } from 'sonner';
import type { VocabWithSRS } from '@/lib/queries/vocabulary';

interface FlashCardProps {
  cards: VocabWithSRS[];
  onComplete: () => void;
}

export function FlashCard({ cards: initialCards, onComplete }: FlashCardProps) {
  const [cards]         = useState(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped,    setIsFlipped]    = useState(false);
  const [isPending,    startTransition] = useTransition();

  // useOptimistic: cập nhật UI ngay, không chờ server
  const [optimisticCards, updateOptimistic] = useOptimistic(
    cards,
    (state, { id, updates }: { id: string; updates: Partial<VocabWithSRS> }) =>
      state.map(c => (c.id === id ? { ...c, ...updates } : c))
  );

  const currentCard = optimisticCards[currentIndex];

  if (!currentCard || currentIndex >= cards.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-bold">Hoàn thành!</h2>
        <p className="text-muted-foreground">Bạn đã ôn tập tất cả thẻ hôm nay.</p>
        <button onClick={onComplete} className="btn-primary">Về trang chủ</button>
      </div>
    );
  }

  const { vocabulary_items: vocab } = currentCard;

  const handleGrade = async (grade: SRSGrade) => {
    const srsResult = calculateSRS(currentCard, grade);
    const exp       = calculateEXP(grade, currentCard.repetitions === 0);

    // Cập nhật optimistic ngay
    startTransition(() => {
      updateOptimistic({
        id: currentCard.id,
        updates: { ...srsResult, next_review_at: srsResult.next_review_at.toISOString() },
      });
    });

    try {
      const res = await fetch('/api/srs/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vocab_id: currentCard.vocab_id, grade }),
      });
      if (!res.ok) throw new Error('Review failed');

      toast.success(`+${exp} EXP`, { duration: 1500 });
      setTimeout(() => { setIsFlipped(false); setCurrentIndex(i => i + 1); }, 300);
    } catch {
      toast.error('Lỗi lưu kết quả. Thử lại nhé!');
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 py-8 max-w-lg mx-auto">
      {/* Progress bar */}
      <div className="w-full">
        <div className="flex justify-between text-sm text-muted-foreground mb-1">
          <span>{currentIndex + 1} / {cards.length}</span>
          <span>{Math.round((currentIndex / cards.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${(currentIndex / cards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card flip animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentCard.id + String(isFlipped)}
          initial={{ rotateY: 90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: -90, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full"
        >
          <div
            className="w-full min-h-56 cursor-pointer rounded-2xl border bg-card shadow-lg p-8 flex flex-col items-center justify-center gap-4 select-none"
            onClick={() => setIsFlipped(f => !f)}
          >
            {!isFlipped ? (
              <>
                <p className="text-4xl font-bold">{vocab.word}</p>
                {vocab.reading && <p className="text-lg text-muted-foreground">{vocab.reading}</p>}
                {/* preload="none" – không tải audio khi chưa cần */}
                {vocab.audio_url && (
                  <audio src={vocab.audio_url} preload="none" id={`audio-${vocab.id}`} className="hidden" />
                )}
                <p className="text-sm text-muted-foreground mt-4">Nhấn để lật thẻ ↩</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-semibold text-center">{vocab.meaning_vi}</p>
                {vocab.example_sentence && (
                  <div className="mt-2 text-center space-y-1">
                    <p className="text-sm text-muted-foreground">{vocab.example_sentence}</p>
                    <p className="text-xs text-muted-foreground/70">{vocab.example_translation}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Grade buttons */}
      {isFlipped && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-4 gap-2 w-full"
        >
          {[
            { grade: 0 as SRSGrade, label: 'Không nhớ', color: 'bg-red-500' },
            { grade: 2 as SRSGrade, label: 'Khó',       color: 'bg-orange-500' },
            { grade: 4 as SRSGrade, label: 'Được',      color: 'bg-blue-500' },
            { grade: 5 as SRSGrade, label: 'Dễ',        color: 'bg-green-500' },
          ].map(({ grade, label, color }) => (
            <button
              key={grade}
              onClick={() => handleGrade(grade)}
              disabled={isPending}
              className={`${color} text-white rounded-xl py-3 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-all`}
            >
              {label}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

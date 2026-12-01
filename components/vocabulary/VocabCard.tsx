'use client';
// components/vocabulary/VocabCard.tsx
import Link from 'next/link';
import { getDifficultyColor } from '@/lib/srs';
import { cn } from '@/lib/utils';
import type { VocabWithSRS } from '@/lib/queries/vocabulary';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

interface VocabCardProps {
  item: VocabWithSRS;
  isDue?: boolean;
}

export function VocabCard({ item, isDue = false }: VocabCardProps) {
  const { vocabulary_items: vocab } = item;
  const diffColor = getDifficultyColor(item.ease_factor);

  return (
    <Link
      href={`/vocabulary/${vocab.id}`}
      className={cn(
        'block rounded-xl border bg-card p-4 hover:shadow-md transition-all hover:-translate-y-0.5',
        isDue && 'border-orange-300 dark:border-orange-700'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xl font-bold truncate">{vocab.word}</p>
          {vocab.reading && <p className="text-sm text-muted-foreground">{vocab.reading}</p>}
          <p className="text-sm mt-1 text-foreground/80 line-clamp-2">{vocab.meaning_vi}</p>
        </div>
        {vocab.jlpt_level && (
          <span className="shrink-0 text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            {vocab.jlpt_level}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span className={cn('font-medium', diffColor)}>
          EF {item.ease_factor.toFixed(1)}
        </span>
        <span>
          {item.repetitions > 0
            ? `Ôn ${item.repetitions} lần`
            : 'Chưa ôn'}
        </span>
        <span>
          {isDue ? '⏰ Cần ôn' : formatDistanceToNow(new Date(item.next_review_at), { addSuffix: true, locale: vi })}
        </span>
      </div>
    </Link>
  );
}

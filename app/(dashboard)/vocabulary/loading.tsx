import { VocabSkeleton } from '@/components/vocabulary/VocabSkeleton';

export default function VocabularyLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-56 bg-muted rounded-lg animate-pulse" />
      <div className="h-6 w-32 bg-muted rounded animate-pulse" />
      <VocabSkeleton count={9} />
    </div>
  );
}

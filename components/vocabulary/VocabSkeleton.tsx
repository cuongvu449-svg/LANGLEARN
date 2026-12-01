// components/vocabulary/VocabSkeleton.tsx
export function VocabSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-4 animate-pulse">
          <div className="h-6 w-20 bg-muted rounded mb-2" />
          <div className="h-4 w-16 bg-muted rounded mb-2" />
          <div className="h-4 w-full bg-muted rounded" />
          <div className="mt-3 flex justify-between">
            <div className="h-3 w-12 bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

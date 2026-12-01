// app/(dashboard)/vocabulary/page.tsx
// Server Component: render danh sách – SEO friendly, không hydrate JS thừa
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getUserVocabulary, getDueVocabulary } from '@/lib/queries/vocabulary';
import { VocabCard } from '@/components/vocabulary/VocabCard';
import { VocabSkeleton } from '@/components/vocabulary/VocabSkeleton';
import { redirect } from 'next/navigation';

export const metadata = { title: 'Từ vựng – LangLearn' };

export default async function VocabularyPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [allVocab, dueVocab] = await Promise.all([
    getUserVocabulary(user.id, 50),
    getDueVocabulary(user.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Từ vựng của tôi</h1>
          <p className="text-muted-foreground">
            {allVocab.length} từ · {dueVocab.length} cần ôn hôm nay
          </p>
        </div>
        {dueVocab.length > 0 && (
          <a href="/vocabulary/review" className="btn-primary">
            Ôn tập ({dueVocab.length})
          </a>
        )}
      </div>

      {dueVocab.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-orange-600">🔥 Cần ôn ngay</h2>
          <Suspense fallback={<VocabSkeleton count={3} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dueVocab.slice(0, 6).map(item => (
                <VocabCard key={item.id} item={item} isDue />
              ))}
            </div>
          </Suspense>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">Tất cả từ vựng</h2>
        <Suspense fallback={<VocabSkeleton count={9} />}>
          {allVocab.length === 0 ? (
            <div className="rounded-xl border bg-card p-12 text-center">
              <p className="text-4xl mb-3">📚</p>
              <p className="font-semibold">Chưa có từ vựng nào</p>
              <p className="text-muted-foreground text-sm mt-1">Thêm từ từ bài đọc hoặc bài nghe</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allVocab.map(item => (
                <VocabCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </Suspense>
      </section>
    </div>
  );
}

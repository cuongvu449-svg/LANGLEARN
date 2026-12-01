// hooks/useVocabulary.ts – Client-side SWR cho vocabulary
import useSWR from 'swr';
import { createClient } from '@/lib/supabase/client';

async function fetchDueCount(): Promise<number> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count } = await supabase
    .from('user_vocabulary')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .lte('next_review_at', new Date().toISOString());

  return count ?? 0;
}

export function useDueCount() {
  return useSWR('due-count', fetchDueCount, {
    refreshInterval: 60_000, // Refresh mỗi 1 phút
    dedupingInterval: 30_000,
  });
}

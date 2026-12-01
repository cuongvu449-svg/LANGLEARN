'use client';
// components/dashboard/BadgeGrid.tsx
import { createClient } from '@/lib/supabase/client';
import useSWR from 'swr';
import Image from 'next/image';

interface Badge {
  earned_at: string;
  badges: { name_vi: string; description: string | null; icon_url: string | null; exp_reward: number };
}

async function fetchBadges(userId: string): Promise<Badge[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('user_badges')
    .select('earned_at, badges (name_vi, description, icon_url, exp_reward)')
    .eq('user_id', userId)
    .order('earned_at', { ascending: false });
  return (data ?? []) as Badge[];
}

export function BadgeGrid({ userId }: { userId: string }) {
  const { data: badges, isLoading } = useSWR(`badges-${userId}`, () => fetchBadges(userId));

  if (isLoading) return <div className="h-24 animate-pulse bg-muted rounded-xl" />;
  if (!badges?.length) {
    return <p className="text-muted-foreground text-sm">Chưa có huy hiệu nào. Hãy học để nhận huy hiệu!</p>;
  }

  return (
    <div className="flex flex-wrap gap-4">
      {badges.map((b, i) => (
        <div key={i} className="flex flex-col items-center gap-1 w-20 text-center" title={b.badges.description ?? ''}>
          {b.badges.icon_url ? (
            <Image src={b.badges.icon_url} alt={b.badges.name_vi} width={48} height={48} />
          ) : (
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">🏆</div>
          )}
          <p className="text-xs font-medium line-clamp-2">{b.badges.name_vi}</p>
          <p className="text-xs text-yellow-500">+{b.badges.exp_reward} EXP</p>
        </div>
      ))}
    </div>
  );
}

// app/(dashboard)/dashboard/page.tsx
import { createClient } from '@/lib/supabase/server';
import { DEMO_ACTIVITIES, DEMO_USER, DEMO_VOCAB, isSupabaseConfigured } from '@/lib/demo-data';
import { redirect } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { ReviewReminder } from '@/components/dashboard/ReviewReminder';

const StatsChart = dynamic(
  () => import('@/components/dashboard/StatsChart').then(m => m.StatsChart),
  { ssr: false, loading: () => <div className="h-64 animate-pulse bg-muted rounded-xl" /> }
);
const BadgeGrid = dynamic(
  () => import('@/components/dashboard/BadgeGrid').then(m => m.BadgeGrid),
  { ssr: false, loading: () => <div className="h-32 animate-pulse bg-muted rounded-xl" /> }
);

export const metadata = { title: 'Dashboard – LangLearn' };

export default async function DashboardPage() {
  const demoMode = !isSupabaseConfigured();
  let userId = DEMO_USER.id;
  let profile: { username?: string | null; current_streak?: number; total_exp?: number } | null = DEMO_USER;
  let activities: Array<{ activity_date: string; words_reviewed: number; words_learned: number; exp_earned: number }> = DEMO_ACTIVITIES;
  let dueCount = DEMO_VOCAB.filter(v => new Date(v.next_review_at) <= new Date()).length;

  if (!demoMode) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');
    userId = user.id;

    const [profileRes, activityRes, dueCountRes] = await Promise.all([
      supabase.from('profiles').select('username, current_streak, total_exp').eq('id', user.id).single(),
      supabase
        .from('daily_activity')
        .select('activity_date, words_reviewed, words_learned, exp_earned')
        .eq('user_id', user.id)
        .order('activity_date', { ascending: false })
        .limit(30),
      supabase
        .from('user_vocabulary')
        .select('id', { count: 'exact' })
        .eq('user_id', user.id)
        .lte('next_review_at', new Date().toISOString()),
    ]);

    profile = profileRes.data;
    activities = activityRes.data ?? [];
    dueCount = dueCountRes.count ?? 0;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Chào {profile?.username ?? 'bạn'}! 👋</h1>
        <p className="text-muted-foreground">Tiếp tục hành trình học tập của bạn.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Streak',    value: `${profile?.current_streak ?? 0} 🔥`, color: 'text-orange-500' },
          { label: 'Tổng EXP', value: profile?.total_exp?.toLocaleString('vi-VN') ?? '0', color: 'text-yellow-500' },
          { label: 'Cần ôn',   value: dueCount.toString(), color: 'text-red-500' },
          { label: 'Hôm nay',  value: `${activities[0]?.words_reviewed ?? 0} từ`, color: 'text-green-500' },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {dueCount > 0 && <ReviewReminder count={dueCount} />}

      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Hoạt động 30 ngày qua</h2>
        <Suspense fallback={<div className="h-64 animate-pulse bg-muted rounded-xl" />}>
          <StatsChart data={activities} />
        </Suspense>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Huy hiệu</h2>
        {demoMode ? (
          <div className="flex flex-wrap gap-4">
            {[
              { name: '7 ngày liên tiếp', exp: 50, icon: '🔥' },
              { name: 'Người mới bắt đầu', exp: 20, icon: '🌱' },
            ].map(b => (
              <div key={b.name} className="flex flex-col items-center gap-1 w-24 text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">{b.icon}</div>
                <p className="text-xs font-medium">{b.name}</p>
                <p className="text-xs text-yellow-500">+{b.exp} EXP</p>
              </div>
            ))}
          </div>
        ) : (
          <Suspense fallback={<div className="h-32 animate-pulse bg-muted rounded-xl" />}>
            <BadgeGrid userId={userId} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

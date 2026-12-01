// app/(dashboard)/dashboard/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { ReviewReminder } from '@/components/dashboard/ReviewReminder';

// Dynamic import – giảm initial bundle ~150KB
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
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [profileRes, activityRes, dueCountRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('daily_activity')
      .select('*')
      .eq('user_id', user.id)
      .order('activity_date', { ascending: false })
      .limit(30),
    supabase
      .from('user_vocabulary')
      .select('id', { count: 'exact' })
      .eq('user_id', user.id)
      .lte('next_review_at', new Date().toISOString()),
  ]);

  const profile    = profileRes.data;
  const activities = activityRes.data ?? [];
  const dueCount   = dueCountRes.count ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Chào {profile?.username}! 👋</h1>
        <p className="text-muted-foreground">Tiếp tục hành trình học tập của bạn.</p>
      </div>

      {/* Stats cards */}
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
        <Suspense fallback={<div className="h-32 animate-pulse bg-muted rounded-xl" />}>
          <BadgeGrid userId={user.id} />
        </Suspense>
      </div>
    </div>
  );
}

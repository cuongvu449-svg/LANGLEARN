// lib/queries/user.ts
import { createClient } from '@/lib/supabase/server';

/** Lấy full profile của user */
export async function getUserProfile(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/** Lấy 30 ngày hoạt động gần nhất */
export async function getRecentActivity(userId: string, days = 30) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('daily_activity')
    .select('*')
    .eq('user_id', userId)
    .order('activity_date', { ascending: false })
    .limit(days);

  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Lấy badges của user */
export async function getUserBadges(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('user_badges')
    .select('*, badges (*)')
    .eq('user_id', userId)
    .order('earned_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Cập nhật settings */
export async function updateUserSettings(
  userId: string,
  settings: { target_lang?: string; daily_goal?: number; native_lang?: string }
) {
  const supabase = createClient();
  const { error } = await supabase
    .from('profiles')
    .update(settings)
    .eq('id', userId);

  if (error) throw new Error(error.message);
}

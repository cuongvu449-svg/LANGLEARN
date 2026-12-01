// hooks/useUser.ts
import useSWR from 'swr';
import { createClient } from '@/lib/supabase/client';

interface UserProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  current_streak: number;
  total_exp: number;
  daily_goal: number;
  target_lang: string;
}

async function fetchUserProfile(): Promise<UserProfile | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('id, username, avatar_url, current_streak, total_exp, daily_goal, target_lang')
    .eq('id', user.id)
    .single();

  return data;
}

export function useUser() {
  const { data, error, isLoading, mutate } = useSWR(
    'user-profile',
    fetchUserProfile,
    {
      revalidateOnFocus:    false,   // Không refetch khi focus tab
      revalidateOnReconnect: true,   // Refetch khi online lại (PWA offline)
      dedupingInterval:     30_000,  // Dedup 30s
    }
  );

  return {
    user:      data,
    isLoading,
    isError:   !!error,
    mutate,                          // Dùng để invalidate sau khi update settings
  };
}

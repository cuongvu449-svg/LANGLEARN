// lib/queries/vocabulary.ts
// Tất cả Supabase queries liên quan đến từ vựng
// Chỉ dùng trong Server Components / API Routes

import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database.types';

type UserVocab = Database['public']['Tables']['user_vocabulary']['Row'];
type VocabItem = Database['public']['Tables']['vocabulary_items']['Row'];

export type VocabWithSRS = UserVocab & { vocabulary_items: VocabItem };

/** Lấy danh sách từ vựng của user kèm thông tin SRS */
export async function getUserVocabulary(userId: string, limit = 50) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('user_vocabulary')
    .select('*, vocabulary_items (*)')
    .eq('user_id', userId)           // dùng index idx_user_vocab_user_id
    .order('next_review_at', { ascending: true })
    .limit(limit);

  if (error) throw new Error(`Failed to fetch vocabulary: ${error.message}`);
  return data as VocabWithSRS[];
}

/** Lấy các thẻ cần review hôm nay */
export async function getDueVocabulary(userId: string) {
  const supabase = createClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('user_vocabulary')
    .select('*, vocabulary_items (*)')
    .eq('user_id', userId)
    .lte('next_review_at', now)       // dùng index idx_user_vocab_next_review
    .order('next_review_at', { ascending: true })
    .limit(50);

  if (error) throw new Error(error.message);
  return data as VocabWithSRS[];
}

/** Tìm kiếm từ vựng trong master list */
export async function searchVocabulary(query: string, level?: string, limit = 20) {
  const supabase = createClient();
  let q = supabase
    .from('vocabulary_items')
    .select('*')
    .or(`word.ilike.%${query}%,meaning_vi.ilike.%${query}%,reading.ilike.%${query}%`)
    .limit(limit);

  if (level) q = q.eq('jlpt_level', level);

  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data;
}

/** Thêm từ vào sổ của user */
export async function addVocabToUser(userId: string, vocabId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('user_vocabulary')
    .upsert(
      { user_id: userId, vocab_id: vocabId },
      { onConflict: 'user_id,vocab_id' }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/** Cập nhật SRS sau khi review */
export async function updateSRSCard(
  userId: string,
  vocabId: string,
  updates: {
    ease_factor: number;
    interval_days: number;
    repetitions: number;
    next_review_at: Date;
    last_reviewed_at: Date;
    is_mastered: boolean;
    correct_count?: number;
    wrong_count?: number;
  }
) {
  const supabase = createClient();
  const { error } = await supabase
    .from('user_vocabulary')
    .update({
      ...updates,
      next_review_at:   updates.next_review_at.toISOString(),
      last_reviewed_at: updates.last_reviewed_at.toISOString(),
    })
    .eq('user_id', userId)
    .eq('vocab_id', vocabId);

  if (error) throw new Error(error.message);
}

/** Xóa từ khỏi sổ */
export async function removeVocabFromUser(userId: string, vocabId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('user_vocabulary')
    .delete()
    .eq('user_id', userId)
    .eq('vocab_id', vocabId);

  if (error) throw new Error(error.message);
}

// app/api/srs/review/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { calculateSRS, calculateEXP } from '@/lib/srs';
import { ReviewSchema } from '@/lib/validations/vocabulary';
import { srsLimiter, getIP } from '@/lib/rate-limit';
import { z } from 'zod';

export async function POST(request: Request) {
  // ── 1. Rate limiting ──
  const ip = getIP(request);
  const { success, limit, remaining } = await srsLimiter.limit(ip);
  if (!success) {
    return NextResponse.json(
      { error: 'Quá nhiều request. Thử lại sau.' },
      { status: 429, headers: { 'X-RateLimit-Limit': String(limit), 'X-RateLimit-Remaining': String(remaining) } }
    );
  }

  // ── 2. Auth ──
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
  }

  // ── 3. Validate input ──
  let body: z.infer<typeof ReviewSchema>;
  try {
    body = ReviewSchema.parse(await request.json());
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Body không hợp lệ' }, { status: 400 });
  }

  const { vocab_id, grade } = body;

  // ── 4. Lấy thẻ hiện tại ──
  const { data: card, error: fetchError } = await supabase
    .from('user_vocabulary')
    .select('*')
    .eq('user_id', user.id)
    .eq('vocab_id', vocab_id)
    .single();

  if (fetchError || !card) {
    return NextResponse.json({ error: 'Không tìm thấy thẻ' }, { status: 404 });
  }

  // ── 5. Tính SM-2 ──
  const srsResult = calculateSRS(
    {
      ease_factor:     card.ease_factor,
      interval_days:   card.interval_days,
      repetitions:     card.repetitions,
      next_review_at:  new Date(card.next_review_at),
      last_reviewed_at: card.last_reviewed_at ? new Date(card.last_reviewed_at) : null,
    },
    grade
  );

  const exp       = calculateEXP(grade, card.repetitions === 0);
  const isCorrect = grade >= 3;

  // ── 6. Cập nhật DB song song ──
  const [updateResult] = await Promise.all([
    supabase
      .from('user_vocabulary')
      .update({
        ease_factor:      srsResult.ease_factor,
        interval_days:    srsResult.interval_days,
        repetitions:      srsResult.repetitions,
        next_review_at:   srsResult.next_review_at.toISOString(),
        last_reviewed_at: srsResult.last_reviewed_at.toISOString(),
        is_mastered:      srsResult.is_mastered,
        correct_count:    isCorrect ? card.correct_count + 1 : card.correct_count,
        wrong_count:     !isCorrect ? card.wrong_count + 1  : card.wrong_count,
      })
      .eq('user_id', user.id)
      .eq('vocab_id', vocab_id),

    supabase.rpc('update_daily_activity', {
      p_user_id:        user.id,
      p_words_reviewed: 1,
      p_words_learned:  card.repetitions === 0 ? 1 : 0,
      p_exp:            exp,
      p_lessons:        0,
    }),
  ]);

  if (updateResult.error) {
    return NextResponse.json({ error: 'Lưu thất bại' }, { status: 500 });
  }

  return NextResponse.json({ success: true, exp, srsResult });
}

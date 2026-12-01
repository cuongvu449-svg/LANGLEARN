// app/api/translate/route.ts
// Click-to-translate dùng trong Listening và Reading
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { translateLimiter, getIP } from '@/lib/rate-limit';
import { z } from 'zod';

const TranslateSchema = z.object({
  word:     z.string().min(1).max(100),
  from_lang: z.string().default('ja'),
  to_lang:   z.string().default('vi'),
});

export async function POST(request: Request) {
  // Rate limit: 20 req/phút
  const { success } = await translateLimiter.limit(getIP(request));
  if (!success) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: z.infer<typeof TranslateSchema>;
  try {
    body = TranslateSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  // 1. Tìm trong DB trước (tránh gọi API tốn tiền)
  const { data: existing } = await supabase
    .from('vocabulary_items')
    .select('word, reading, meaning_vi, meaning_en, example_sentence')
    .eq('word', body.word)
    .eq('lang', body.from_lang)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ data: existing, source: 'db' });
  }

  // 2. Fallback: Google Translate API
  if (!process.env.GOOGLE_TRANSLATE_API_KEY) {
    return NextResponse.json({ error: 'Translate API not configured' }, { status: 503 });
  }

  const url = `https://translation.googleapis.com/language/translate/v2?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: body.word, source: body.from_lang, target: body.to_lang }),
  });

  if (!res.ok) return NextResponse.json({ error: 'Translation failed' }, { status: 502 });

  const json = await res.json();
  const translation = json.data?.translations?.[0]?.translatedText ?? '';

  return NextResponse.json({
    data: { word: body.word, meaning_vi: translation },
    source: 'google',
  });
}

// app/api/vocabulary/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { searchVocabulary, addVocabToUser } from '@/lib/queries/vocabulary';
import { SearchVocabSchema, AddVocabSchema } from '@/lib/validations/vocabulary';
import { apiLimiter, getIP } from '@/lib/rate-limit';
import { z } from 'zod';

// GET /api/vocabulary?q=...&level=N5&page=1&limit=20
export async function GET(request: Request) {
  const { success } = await apiLimiter.limit(getIP(request));
  if (!success) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

  const { searchParams } = new URL(request.url);
  const params = SearchVocabSchema.safeParse(Object.fromEntries(searchParams));
  if (!params.success) return NextResponse.json({ error: params.error.errors }, { status: 400 });

  const { q, level, limit } = params.data;
  const data = q ? await searchVocabulary(q, level, limit) : [];
  return NextResponse.json({ data });
}

// POST /api/vocabulary – thêm từ vào sổ
export async function POST(request: Request) {
  const { success } = await apiLimiter.limit(getIP(request));
  if (!success) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: z.infer<typeof AddVocabSchema>;
  try {
    body = AddVocabSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const result = await addVocabToUser(user.id, body.vocab_id);
  return NextResponse.json({ data: result }, { status: 201 });
}

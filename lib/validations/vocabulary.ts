// lib/validations/vocabulary.ts
import { z } from 'zod';

export const ReviewSchema = z.object({
  vocab_id: z.string().uuid('vocab_id phải là UUID hợp lệ'),
  grade:    z.number().int().min(0).max(5, 'Grade phải từ 0-5'),
});

export const AddVocabSchema = z.object({
  vocab_id: z.string().uuid(),
});

export const SearchVocabSchema = z.object({
  q:     z.string().min(1).max(100).optional(),
  level: z.enum(['N5','N4','N3','N2','N1']).optional(),
  page:  z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ReviewInput     = z.infer<typeof ReviewSchema>;
export type AddVocabInput   = z.infer<typeof AddVocabSchema>;
export type SearchVocabInput= z.infer<typeof SearchVocabSchema>;

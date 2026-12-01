// lib/validations/settings.ts
import { z } from 'zod';

export const SettingsSchema = z.object({
  target_lang: z.enum(['ja', 'ko', 'zh', 'en', 'fr']).optional(),
  native_lang: z.enum(['vi', 'en']).optional(),
  daily_goal:  z.coerce.number().int().min(5).max(200).optional(),
  username:    z.string().min(2).max(30).optional(),
});

export type SettingsInput = z.infer<typeof SettingsSchema>;

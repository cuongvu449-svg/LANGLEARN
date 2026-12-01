// lib/validations/auth.ts
import { z } from 'zod';

export const LoginSchema = z.object({
  email:    z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
});

export const RegisterSchema = z.object({
  email:    z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  username: z.string().min(2).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Chỉ dùng chữ, số, gạch dưới'),
});

export type LoginInput    = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;

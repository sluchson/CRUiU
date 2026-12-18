import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Podaj poprawny adres e-mail'),
  password: z.string().min(1, 'Hasło jest wymagane'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type AuthUser = { id: number; email: string; name: string };

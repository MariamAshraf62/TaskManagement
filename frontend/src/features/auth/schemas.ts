import { z } from 'zod';

// Must match the backend's STRONG_PASSWORD_REGEX exactly (auth.validator.ts)
// so the user never sees a different rule on the client vs. the server.
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+{};:,<.>?]).{8,}$/;

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(
    STRONG_PASSWORD_REGEX,
    'Password needs an uppercase letter, a lowercase letter, a number, and a special character'
  );

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: passwordSchema,
});

export type LoginSchema = z.infer<typeof loginSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;

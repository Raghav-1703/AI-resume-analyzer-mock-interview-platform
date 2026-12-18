import { z } from 'zod';

export const registerSchema = z.object({
  full_name: z.string().trim().min(1, 'Full name is required').max(255),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Please enter a valid email address')),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  target_role: z.string().trim().max(255).optional().default(''),
  skills: z.string().trim().optional().default(''),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Please enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
});

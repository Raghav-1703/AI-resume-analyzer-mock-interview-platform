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

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(1, 'Full name is required').max(255),
  target_role: z.string().trim().max(255).optional().default(''),
  skills: z.string().trim().optional().default(''),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z
    .string()
    .min(8, 'New password must be at least 8 characters long'),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password is required to delete your account'),
});

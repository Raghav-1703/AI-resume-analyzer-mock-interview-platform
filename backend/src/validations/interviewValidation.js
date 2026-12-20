import { z } from 'zod';

export const createInterviewSchema = z.object({
  resume_id: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().int().positive('Invalid resume ID').optional()
  ),
  target_role: z
    .string()
    .trim()
    .min(1, 'Target role is required')
    .max(255, 'Target role is too long'),
  difficulty: z.enum(['easy', 'medium', 'hard'], {
    message: 'Difficulty must be easy, medium, or hard',
  }),
  question_count: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? 5 : Number(val)),
    z
      .number()
      .int('Question count must be a whole number')
      .min(3, 'Minimum 3 questions')
      .max(10, 'Maximum 10 questions')
  ),
});

export const submitInterviewSchema = z.object({
  answers: z
    .array(
      z.object({
        question_id: z.number().int().positive('Invalid question ID'),
        answer: z.string().max(10000, 'Answer is too long'),
      })
    )
    .min(1, 'Please provide at least one answer'),
});

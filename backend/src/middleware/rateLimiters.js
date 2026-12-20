import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error:
        'Too many authentication attempts. Please try again in 15 minutes.',
    });
  },
});

export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip),
  handler: (_req, res) => {
    res.status(429).json({
      error:
        'AI request limit reached (20 per hour). Please wait a little while and try again.',
    });
  },
});

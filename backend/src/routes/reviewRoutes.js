import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { aiLimiter } from '../middleware/rateLimiters.js';
import { createOrGetReview, getReview } from '../controllers/reviewController.js';

const router = Router();

router.use(authMiddleware);

router.post('/:id/review', aiLimiter, createOrGetReview);
router.get('/:id/review', getReview);

export default router;

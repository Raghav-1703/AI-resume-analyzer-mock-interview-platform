import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { createOrGetReview, getReview } from '../controllers/reviewController.js';

const router = Router();

router.use(authMiddleware);

router.post('/:id/review', createOrGetReview);
router.get('/:id/review', getReview);

export default router;

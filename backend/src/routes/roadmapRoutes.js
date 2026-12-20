import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { aiLimiter } from '../middleware/rateLimiters.js';
import {
  deleteRoadmap,
  generateRoadmap,
  getLatestRoadmap,
  getRoadmapById,
} from '../controllers/roadmapController.js';

const router = Router();

router.use(authMiddleware);

router.post('/', aiLimiter, generateRoadmap);
router.get('/latest', getLatestRoadmap);
router.get('/:id', getRoadmapById);
router.delete('/:id', deleteRoadmap);

export default router;

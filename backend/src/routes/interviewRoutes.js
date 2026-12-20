import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import {
  createInterview,
  deleteInterview,
  getInterviewById,
  listInterviews,
  submitInterview,
} from '../controllers/interviewController.js';

const router = Router();

router.use(authMiddleware);

router.post('/', createInterview);
router.get('/', listInterviews);
router.get('/:id', getInterviewById);
router.post('/:id/submit', submitInterview);
router.delete('/:id', deleteInterview);

export default router;

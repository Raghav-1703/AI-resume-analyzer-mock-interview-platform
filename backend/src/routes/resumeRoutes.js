import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { uploadResumeFile } from '../middleware/uploadMiddleware.js';
import {
  deleteResume,
  getResumeById,
  listResumes,
  uploadResume,
} from '../controllers/resumeController.js';

const router = Router();

router.use(authMiddleware);

router.post('/', uploadResumeFile, uploadResume);
router.get('/', listResumes);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);

export default router;

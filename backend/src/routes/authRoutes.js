import { Router } from 'express';
import {
  changePassword,
  deleteAccount,
  getMe,
  getStats,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

router.get('/me', authMiddleware, getMe);
router.put('/profile', authMiddleware, updateProfile);
router.put('/password', authMiddleware, changePassword);
router.delete('/account', authMiddleware, deleteAccount);
router.get('/stats', authMiddleware, getStats);

export default router;

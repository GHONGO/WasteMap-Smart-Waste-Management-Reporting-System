import express from 'express';
import { register, login, getMe, requestPasswordReset, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

import { rateLimit } from '../middleware/rateLimit.js';

const router = express.Router();

router.post('/register', rateLimit, register);
router.post('/login', rateLimit, login);
router.get('/me', protect, getMe);
router.post('/request-password-reset', requestPasswordReset);
router.post('/change-password', protect, changePassword);

export default router;

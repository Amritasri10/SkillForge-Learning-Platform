import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { register, login, getMe, sendOtp, verifyOtp, forgotPassword, resetPassword, changePassword } from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

export default router;

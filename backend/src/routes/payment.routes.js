import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { createOrder, verifyPayment, getPaymentHistory, enrollFree } from '../controllers/payment.controller.js';
import Payment from '../models/Payment.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// Admin: all payments
router.get('/', protect, restrictTo('admin', 'instructor'), async (req, res) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const payments = await Payment.find()
      .populate('student', 'name email')
      .populate('course', 'title')
      .populate('batch', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Payment.countDocuments();
    return sendSuccess(res, 200, 'Payments fetched', { payments, total });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
});

router.post('/enroll-free', protect, enrollFree);   // ← free enrollment
router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/history', protect, getPaymentHistory);

export default router;

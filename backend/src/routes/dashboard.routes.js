import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { getStudentDashboard, getAdminDashboard } from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/admin', protect, restrictTo('admin', 'instructor'), getAdminDashboard);
router.get('/student', protect, getStudentDashboard);

export default router;

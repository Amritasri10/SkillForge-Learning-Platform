import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { getUpcomingLiveClasses, getLiveClass, createLiveClass, startLiveClass, endLiveClass, joinLiveClass } from '../controllers/live.controller.js';

const router = Router();

router.get('/', protect, getUpcomingLiveClasses);
router.get('/:id', protect, getLiveClass);
router.post('/', protect, restrictTo('instructor', 'admin'), createLiveClass);
router.put('/:id/start', protect, restrictTo('instructor', 'admin'), startLiveClass);
router.put('/:id/end', protect, restrictTo('instructor', 'admin'), endLiveClass);
router.post('/:id/join', protect, joinLiveClass);

export default router;

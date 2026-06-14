import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { getTests, getTest, createTest, submitTest, getTestResult, getLeaderboard } from '../controllers/test.controller.js';

const router = Router();

router.get('/', protect, getTests);
router.get('/:id', protect, getTest);
router.get('/:id/leaderboard', protect, getLeaderboard);
router.post('/', protect, restrictTo('instructor', 'admin'), createTest);
router.post('/:id/submit', protect, submitTest);
router.get('/:id/result/:attemptId', protect, getTestResult);

export default router;

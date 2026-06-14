import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { getDoubts, getDoubt, createDoubt, replyToDoubt, upvoteDoubt, resolveDoubt } from '../controllers/doubt.controller.js';

const router = Router();

router.get('/', protect, getDoubts);
router.get('/:id', protect, getDoubt);
router.post('/', protect, createDoubt);
router.post('/:id/reply', protect, replyToDoubt);
router.post('/:id/upvote', protect, upvoteDoubt);
router.put('/:id/resolve', protect, resolveDoubt);

export default router;

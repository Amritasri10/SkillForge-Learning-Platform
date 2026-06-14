import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { updateProfile, getProfile, getWatchHistory, getBookmarks, toggleBookmark } from '../controllers/user.controller.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// Admin: all users
router.get('/all', protect, restrictTo('admin', 'instructor'), async (req, res) => {
  try {
    const { page = 1, limit = 15, role } = req.query;
    const filter = {};
    if (role) filter.role = role;
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(filter);
    return sendSuccess(res, 200, 'Users fetched', { users, total, page: Number(page) });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
});

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/watch-history', protect, getWatchHistory);
router.get('/bookmarks', protect, getBookmarks);
router.post('/bookmarks/:videoId', protect, toggleBookmark);

export default router;

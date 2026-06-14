import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../controllers/notification.controller.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// Admin: broadcast to all users
router.post('/broadcast', protect, restrictTo('admin', 'instructor'), async (req, res) => {
  try {
    const { title, message, type = 'general' } = req.body;
    if (!title || !message) return sendError(res, 400, 'Title and message are required');
    const users = await User.find({}, '_id');
    const notifications = users.map((u) => ({ recipient: u._id, title, message, type }));
    await Notification.insertMany(notifications);
    return sendSuccess(res, 201, `Notification sent to ${users.length} users`);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
});

router.get('/', protect, getNotifications);
router.put('/:id/read', protect, markAsRead);
router.put('/read-all', protect, markAllAsRead);
router.delete('/:id', protect, deleteNotification);

export default router;

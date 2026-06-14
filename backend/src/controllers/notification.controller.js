import Notification from '../models/Notification.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    return sendSuccess(res, 200, 'Notifications fetched', { notifications, unreadCount });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const markAsRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true, readAt: new Date() });
    return sendSuccess(res, 200, 'Marked as read');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
    return sendSuccess(res, 200, 'All notifications marked as read');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const deleteNotification = async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Notification deleted');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

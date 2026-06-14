import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('enrolledCourses', 'title thumbnail category')
      .populate('enrolledBatches', 'name thumbnail');
    return sendSuccess(res, 200, 'Profile fetched', { user });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = ['name', 'phone', 'bio', 'avatar', 'fcmToken'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    return sendSuccess(res, 200, 'Profile updated', { user });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getWatchHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('watchHistory')
      .populate('watchHistory.video', 'title thumbnail duration subject');
    return sendSuccess(res, 200, 'Watch history', { watchHistory: user.watchHistory });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('bookmarks')
      .populate('bookmarks', 'title thumbnail duration subject instructor');
    return sendSuccess(res, 200, 'Bookmarks', { bookmarks: user.bookmarks });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const toggleBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const videoId = req.params.videoId;
    const isBookmarked = user.bookmarks.includes(videoId);
    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter((id) => id.toString() !== videoId);
    } else {
      user.bookmarks.push(videoId);
    }
    await user.save();
    return sendSuccess(res, 200, isBookmarked ? 'Bookmark removed' : 'Bookmarked', { isBookmarked: !isBookmarked });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

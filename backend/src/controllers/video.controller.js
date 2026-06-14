import Video from '../models/Video.js';
import User from '../models/User.js';
import uploadToCloudinary from '../utils/uploadToCloudinary.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getVideos = async (req, res) => {
  try {
    const { batchId, courseId, subject, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (batchId) filter.batch = batchId;
    if (courseId) filter.course = courseId;
    if (subject) filter.subject = subject;
    const videos = await Video.find(filter)
      .populate('instructor', 'name avatar')
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Video.countDocuments(filter);
    return sendSuccess(res, 200, 'Videos fetched', { videos, total, page: Number(page) });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('instructor', 'name avatar')
      .populate('notes');
    if (!video) return sendError(res, 404, 'Video not found');
    video.views += 1;
    await video.save();
    return sendSuccess(res, 200, 'Video fetched', { video });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createVideo = async (req, res) => {
  try {
    const data = { ...req.body, instructor: req.user._id };
    if (req.files?.thumbnail) {
      const { url } = await uploadToCloudinary(req.files.thumbnail[0].buffer, 'technosavvys/video-thumbnails', 'image');
      data.thumbnail = url;
    }
    if (req.files?.video) {
      const { url } = await uploadToCloudinary(req.files.video[0].buffer, 'technosavvys/videos', 'video');
      data.videoUrl = url;
    }
    if (typeof data.tags === 'string') data.tags = JSON.parse(data.tags);
    const video = await Video.create(data);
    return sendSuccess(res, 201, 'Video created', { video });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const updateVideo = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.files?.thumbnail) {
      const { url } = await uploadToCloudinary(req.files.thumbnail[0].buffer, 'technosavvys/video-thumbnails', 'image');
      updates.thumbnail = url;
    }
    if (typeof updates.tags === 'string') updates.tags = JSON.parse(updates.tags);
    const video = await Video.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!video) return sendError(res, 404, 'Video not found');
    return sendSuccess(res, 200, 'Video updated', { video });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const deleteVideo = async (req, res) => {
  try {
    await Video.findByIdAndUpdate(req.params.id, { isActive: false });
    return sendSuccess(res, 200, 'Video deleted');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const updateWatchProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    const user = await User.findById(req.user._id);
    const historyEntry = user.watchHistory.find((h) => h.video.toString() === req.params.id);
    if (historyEntry) {
      historyEntry.progress = progress;
      historyEntry.watchedAt = new Date();
    } else {
      user.watchHistory.push({ video: req.params.id, progress });
    }
    if (progress >= 90 && !user.completedVideos.includes(req.params.id)) {
      user.completedVideos.push(req.params.id);
      user.points += 10;
    }
    await user.save();
    return sendSuccess(res, 200, 'Progress updated', { progress });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const likeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return sendError(res, 404, 'Video not found');
    const liked = video.likes.includes(req.user._id);
    if (liked) {
      video.likes = video.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      video.likes.push(req.user._id);
    }
    await video.save();
    return sendSuccess(res, 200, liked ? 'Unliked' : 'Liked', { likes: video.likes.length });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};



export const uploadVideoFile = async (req, res) => {
  try {
    if (!req.file) return sendError(res, 400, 'Video file is required');
    const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/videos', 'video');
    // Return url at both root and data.url for compatibility
    return res.status(200).json({ success: true, url, data: { url } });
  } catch (err) {
    console.error('Video upload error:', err);
    return sendError(res, 500, err.message || 'Video upload failed');
  }
};

export const uploadThumbnailFile = async (req, res) => {
  try {
    if (!req.file) return sendError(res, 400, 'Thumbnail is required');
    const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/video-thumbnails', 'image');
    return res.status(200).json({ success: true, url, data: { url } });
  } catch (err) {
    console.error('Thumbnail upload error:', err);
    return sendError(res, 500, err.message || 'Thumbnail upload failed');
  }
};

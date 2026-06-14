import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';
import {
  getVideos, getVideo, createVideo, updateVideo, deleteVideo,
  updateWatchProgress, likeVideo, uploadVideoFile, uploadThumbnailFile,
} from '../controllers/video.controller.js';
import Video from '../models/Video.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// ── Public: free videos (no auth needed) ──────────────────────────────────────
router.get('/free', async (req, res) => {
  try {
    const { batchId, courseId, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true, isFree: true };
    if (batchId) filter.batch = batchId;
    if (courseId) filter.course = courseId;
    const videos = await Video.find(filter)
      .populate('instructor', 'name avatar')
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Video.countDocuments(filter);
    return sendSuccess(res, 200, 'Free videos fetched', { videos, total });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
});

// ── Protected: all videos (enrolled students) ─────────────────────────────────
router.get('/', protect, getVideos);
router.get('/:id', protect, getVideo);

// ── Upload endpoints ──────────────────────────────────────────────────────────
router.post('/upload-video', protect, restrictTo('admin', 'instructor'), upload.single('video'), uploadVideoFile);
router.post('/upload-thumbnail', protect, restrictTo('admin', 'instructor'), upload.single('image'), uploadThumbnailFile);

// ── CRUD ──────────────────────────────────────────────────────────────────────
router.post('/', protect, restrictTo('instructor', 'admin'),
  upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'video', maxCount: 1 }]),
  createVideo
);
router.put('/:id', protect, restrictTo('instructor', 'admin'),
  upload.fields([{ name: 'thumbnail', maxCount: 1 }]),
  updateVideo
);
router.delete('/:id', protect, restrictTo('admin'), deleteVideo);
router.post('/:id/progress', protect, updateWatchProgress);
router.post('/:id/like', protect, likeVideo);

export default router;

import Batch from '../models/Batch.js';
import Video from '../models/Video.js';
import Note from '../models/Note.js';
import Test from '../models/Test.js';
import LiveClass from '../models/LiveClass.js';
import uploadToCloudinary from '../utils/uploadToCloudinary.js';
import { sendSuccess, sendError } from '../utils/response.js';
import Course from '../models/Course.js';

export const getAllBatches = async (req, res) => {
  try {
    const { category, isFree, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (isFree !== undefined) filter.isFree = isFree === 'true';
    const batches = await Batch.find(filter)
      .populate('instructor', 'name avatar')
      .populate('course', 'title thumbnail')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Batch.countDocuments(filter);
    return sendSuccess(res, 200, 'Batches fetched', { batches, total });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate('instructor', 'name avatar bio')
      .populate('course', 'title thumbnail');
    if (!batch) return sendError(res, 404, 'Batch not found');
    return sendSuccess(res, 200, 'Batch fetched', { batch });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getBatchContent = async (req, res) => {
  try {
    const batchId = req.params.id;
    const [videos, notes, tests, liveClasses] = await Promise.all([
      Video.find({ batch: batchId, isActive: true }).sort({ order: 1 }),
      Note.find({ batch: batchId, isActive: true }).sort({ createdAt: -1 }),
      Test.find({ batch: batchId, isActive: true }).sort({ createdAt: -1 }),
      LiveClass.find({ batch: batchId }).sort({ scheduledAt: 1 }),
    ]);
    return sendSuccess(res, 200, 'Batch content fetched', { videos, notes, tests, liveClasses });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};


export const createBatch = async (req, res) => {
  try {
    const data = {
      ...req.body,
      instructor: req.user._id,
    };

    // Upload thumbnail
    if (req.file) {
      const { url } = await uploadToCloudinary(
        req.file.buffer,
        'technosavvys/batches',
        'image'
      );

      data.thumbnail = url;
    }

    // Parse JSON fields
    if (typeof data.schedule === 'string') {
      data.schedule = JSON.parse(data.schedule);
    }

    if (typeof data.subjects === 'string') {
      data.subjects = JSON.parse(data.subjects);
    }

    if (typeof data.tags === 'string') {
      data.tags = JSON.parse(data.tags);
    }

    // CREATE BATCH
    const batch = await Batch.create(data);

    // ADD BATCH ID INTO COURSE
    if (batch.course) {
      await Course.findByIdAndUpdate(
        batch.course,
        {
          $push: {
            batches: batch._id,
          },
        }
      );
    }

    return sendSuccess(res, 201, 'Batch created', { batch });

  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const updateBatch = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) {
      const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/batches', 'image');
      updates.thumbnail = url;
    }
    if (typeof updates.schedule === 'string') updates.schedule = JSON.parse(updates.schedule);
    if (typeof updates.subjects === 'string') updates.subjects = JSON.parse(updates.subjects);
    if (typeof updates.tags === 'string') updates.tags = JSON.parse(updates.tags);
    const batch = await Batch.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!batch) return sendError(res, 404, 'Batch not found');
    return sendSuccess(res, 200, 'Batch updated', { batch });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const deleteBatch = async (req, res) => {
  try {
    await Batch.findByIdAndUpdate(req.params.id, { isActive: false });
    return sendSuccess(res, 200, 'Batch deleted');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

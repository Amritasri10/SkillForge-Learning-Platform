import Doubt from '../models/Doubt.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getDoubts = async (req, res) => {
  try {
    const { batchId, courseId, subject, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (batchId) filter.batch = batchId;
    if (courseId) filter.course = courseId;
    if (subject) filter.subject = subject;
    if (status) filter.status = status;
    const doubts = await Doubt.find(filter)
      .populate('student', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Doubt.countDocuments(filter);
    return sendSuccess(res, 200, 'Doubts fetched', { doubts, total });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getDoubt = async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id)
      .populate('student', 'name avatar')
      .populate('replies.user', 'name avatar role');
    if (!doubt) return sendError(res, 404, 'Doubt not found');
    return sendSuccess(res, 200, 'Doubt fetched', { doubt });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createDoubt = async (req, res) => {
  try {
    const doubt = await Doubt.create({ ...req.body, student: req.user._id });
    return sendSuccess(res, 201, 'Doubt posted', { doubt });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const replyToDoubt = async (req, res) => {
  try {
    const { message, imageUrl } = req.body;
    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) return sendError(res, 404, 'Doubt not found');
    const isInstructor = ['instructor', 'admin'].includes(req.user.role);
    doubt.replies.push({ user: req.user._id, message, imageUrl, isInstructor });
    if (isInstructor) doubt.status = 'answered';
    await doubt.save();
    return sendSuccess(res, 200, 'Reply added', { doubt });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const upvoteDoubt = async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) return sendError(res, 404, 'Doubt not found');
    const upvoted = doubt.upvotes.includes(req.user._id);
    if (upvoted) {
      doubt.upvotes = doubt.upvotes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      doubt.upvotes.push(req.user._id);
    }
    await doubt.save();
    return sendSuccess(res, 200, upvoted ? 'Upvote removed' : 'Upvoted', { upvotes: doubt.upvotes.length });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const resolveDoubt = async (req, res) => {
  try {
    const doubt = await Doubt.findByIdAndUpdate(req.params.id, { isResolved: true, status: 'closed' }, { new: true });
    return sendSuccess(res, 200, 'Doubt resolved', { doubt });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

import LiveClass from '../models/LiveClass.js';
import { v4 as uuidv4 } from 'uuid';
import { sendSuccess, sendError } from '../utils/response.js';

export const getUpcomingLiveClasses = async (req, res) => {
  try {
    const { batchId, courseId, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'student') {
      filter.status = { $in: ['scheduled', 'live'] };
    } else if (status) {
      filter.status = status;
    }
    if (batchId) filter.batch = batchId;
    if (courseId) filter.course = courseId;
    const liveClasses = await LiveClass.find(filter)
      .populate('instructor', 'name avatar')
      .populate('batch', 'name')
      .sort({ scheduledAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await LiveClass.countDocuments(filter);
    return sendSuccess(res, 200, 'Live classes fetched', { liveClasses, total, page: Number(page) });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id)
      .populate('instructor', 'name avatar')
      .populate('batch', 'name enrolledStudents');
    if (!liveClass) return sendError(res, 404, 'Live class not found');
    return sendSuccess(res, 200, 'Live class fetched', { liveClass });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createLiveClass = async (req, res) => {
  try {
    const roomId = uuidv4();
    const liveClass = await LiveClass.create({ ...req.body, instructor: req.user._id, roomId });
    const io = req.app.get('io');
    io.emit('new_live_class', { liveClass });
    return sendSuccess(res, 201, 'Live class scheduled', { liveClass });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const startLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndUpdate(req.params.id, { status: 'live' }, { new: true });
    const io = req.app.get('io');
    io.to(liveClass.roomId).emit('class_started', { liveClassId: liveClass._id });
    return sendSuccess(res, 200, 'Live class started', { liveClass });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const endLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndUpdate(req.params.id, { status: 'ended' }, { new: true });
    const io = req.app.get('io');
    io.to(liveClass.roomId).emit('class_ended', { liveClassId: liveClass._id });
    return sendSuccess(res, 200, 'Live class ended', { liveClass });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const joinLiveClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);
    if (!liveClass) return sendError(res, 404, 'Live class not found');
    if (liveClass.status === 'ended') return sendError(res, 400, 'Class has ended');
    const alreadyJoined = liveClass.attendees.find((a) => a.user.toString() === req.user._id.toString());
    if (!alreadyJoined) {
      liveClass.attendees.push({ user: req.user._id, joinedAt: new Date() });
      liveClass.currentViewers += 1;
      if (liveClass.currentViewers > liveClass.maxViewers) liveClass.maxViewers = liveClass.currentViewers;
      await liveClass.save();
    }
    return sendSuccess(res, 200, 'Joined live class', { roomId: liveClass.roomId, streamUrl: liveClass.streamUrl, liveClass });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

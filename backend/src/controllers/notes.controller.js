import Note from '../models/Note.js';
import uploadToCloudinary from '../utils/uploadToCloudinary.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getNotes = async (req, res) => {
  try {
    const { batchId, courseId, subject, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (batchId) filter.batch = batchId;
    if (courseId) filter.course = courseId;
    if (subject) filter.subject = subject;
    const notes = await Note.find(filter)
      .populate('instructor', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Note.countDocuments(filter);
    return sendSuccess(res, 200, 'Notes fetched', { notes, total, page: Number(page) });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('instructor', 'name avatar');
    if (!note) return sendError(res, 404, 'Note not found');
    return sendSuccess(res, 200, 'Note fetched', { note });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const downloadNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return sendError(res, 404, 'Note not found');
    note.downloads += 1;
    await note.save();
    return sendSuccess(res, 200, 'Download URL', { fileUrl: note.fileUrl });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createNote = async (req, res) => {
  try {
    const data = { ...req.body, instructor: req.user._id };
    if (req.file) {
      const resourceType = req.file.mimetype === 'application/pdf' ? 'raw' : 'image';
      const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/notes', resourceType);
      data.fileUrl = url;
      data.fileSize = Math.round(req.file.size / 1024);
    }
    if (!data.fileUrl) return sendError(res, 400, 'Note file is required');
    if (typeof data.tags === 'string') data.tags = JSON.parse(data.tags);
    const note = await Note.create(data);
    return sendSuccess(res, 201, 'Note created', { note });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const updateNote = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) {
      const resourceType = req.file.mimetype === 'application/pdf' ? 'raw' : 'image';
      const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/notes', resourceType);
      updates.fileUrl = url;
      updates.fileSize = Math.round(req.file.size / 1024);
    }
    const note = await Note.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!note) return sendError(res, 404, 'Note not found');
    return sendSuccess(res, 200, 'Note updated', { note });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const deleteNote = async (req, res) => {
  try {
    await Note.findByIdAndUpdate(req.params.id, { isActive: false });
    return sendSuccess(res, 200, 'Note deleted');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

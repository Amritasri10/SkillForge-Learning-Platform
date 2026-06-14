import Course from '../models/Course.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import uploadToCloudinary from '../utils/uploadToCloudinary.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getAllCourses = async (req, res) => {
  try {
    const { category, isFree, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (isFree !== undefined) filter.isFree = isFree === 'true';
    const courses = await Course.find(filter)
      .populate('instructor', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Course.countDocuments(filter);
    return sendSuccess(res, 200, 'Courses fetched', { courses, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name avatar bio')
      .populate('batches');
    if (!course) return sendError(res, 404, 'Course not found');
    return sendSuccess(res, 200, 'Course fetched', { course });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createCourse = async (req, res) => {
  try {
    const data = { ...req.body, instructor: req.user._id };
    if (req.file) {
      const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/courses', 'image');
      data.thumbnail = url;
    }
    if (typeof data.syllabus === 'string') data.syllabus = JSON.parse(data.syllabus);
    if (typeof data.highlights === 'string') data.highlights = JSON.parse(data.highlights);
    if (typeof data.tags === 'string') data.tags = JSON.parse(data.tags);
    const course = await Course.create(data);
    if (course.category) {
      await Category.findOneAndUpdate({ name: course.category }, { $inc: { courseCount: 1 } });
    }
    return sendSuccess(res, 201, 'Course created', { course });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const updateCourse = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) {
      const { url } = await uploadToCloudinary(req.file.buffer, 'technosavvys/courses', 'image');
      updates.thumbnail = url;
    }
    if (typeof updates.syllabus === 'string') updates.syllabus = JSON.parse(updates.syllabus);
    if (typeof updates.highlights === 'string') updates.highlights = JSON.parse(updates.highlights);
    if (typeof updates.tags === 'string') updates.tags = JSON.parse(updates.tags);
    const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!course) return sendError(res, 404, 'Course not found');
    return sendSuccess(res, 200, 'Course updated', { course });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (course?.category) {
      await Category.findOneAndUpdate({ name: course.category }, { $inc: { courseCount: -1 } });
    }
    return sendSuccess(res, 200, 'Course deleted');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const searchCourses = async (req, res) => {
  try {
    const { q } = req.query;
    const courses = await Course.find({
      isActive: true,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } },
      ],
    }).populate('instructor', 'name avatar').limit(20);
    return sendSuccess(res, 200, 'Search results', { courses });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getEnrolledCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'enrolledCourses',
      populate: { path: 'instructor', select: 'name avatar' },
    });
    return sendSuccess(res, 200, 'Enrolled courses', { courses: user.enrolledCourses });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const rateCourse = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const course = await Course.findById(req.params.id);
    if (!course) return sendError(res, 404, 'Course not found');
    const existingReview = course.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (existingReview) {
      existingReview.rating = rating;
      existingReview.comment = comment;
    } else {
      course.reviews.push({ user: req.user._id, rating, comment });
    }
    const totalRating = course.reviews.reduce((sum, r) => sum + r.rating, 0);
    course.rating = totalRating / course.reviews.length;
    course.totalRatings = course.reviews.length;
    await course.save();
    return sendSuccess(res, 200, 'Rating submitted', { course });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

import Category from '../models/Category.js';
import Course from '../models/Course.js';
import cloudinary from '../config/cloudinary.js';
import { sendSuccess, sendError } from '../utils/response.js';

const uploadBuffer = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
    return sendSuccess(res, 200, 'Categories fetched', { categories });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getCategoryBySlug = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) return sendError(res, 404, 'Category not found');
    const courses = await Course.find({ category: category.name, isActive: true })
      .populate('instructor', 'name avatar').sort({ createdAt: -1 }).limit(20);
    return sendSuccess(res, 200, 'Category fetched', { category, courses });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, icon, color, description, order } = req.body;
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    let imageUrl = '';
    if (req.file) {
      const result = await uploadBuffer(req.file.buffer, 'technosavvys/categories');
      imageUrl = result.secure_url;
    }
    const category = await Category.create({ name, slug, icon, color, description, order, imageUrl });
    return sendSuccess(res, 201, 'Category created', { category });
  } catch (err) {
    if (err.code === 11000) return sendError(res, 400, 'Category already exists');
    return sendError(res, 500, err.message);
  }
};

export const updateCategory = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) {
      const result = await uploadBuffer(req.file.buffer, 'technosavvys/categories');
      updates.imageUrl = result.secure_url;
    }
    if (updates.name) {
      updates.slug = updates.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    }
    const category = await Category.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!category) return sendError(res, 404, 'Category not found');
    return sendSuccess(res, 200, 'Category updated', { category });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    return sendSuccess(res, 200, 'Category deleted');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const syncCourseCounts = async (req, res) => {
  try {
    const categories = await Category.find();
    for (const cat of categories) {
      const count = await Course.countDocuments({ category: cat.name, isActive: true });
      await Category.findByIdAndUpdate(cat._id, { courseCount: count });
    }
    return sendSuccess(res, 200, 'Course counts synced');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

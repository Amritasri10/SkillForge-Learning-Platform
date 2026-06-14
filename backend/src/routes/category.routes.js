import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';
import { getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory, syncCourseCounts } from '../controllers/category.controller.js';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);
router.post('/', protect, restrictTo('admin'), upload.single('image'), createCategory);
router.put('/:id', protect, restrictTo('admin'), upload.single('image'), updateCategory);
router.delete('/:id', protect, restrictTo('admin'), deleteCategory);
router.post('/admin/sync-counts', protect, restrictTo('admin'), syncCourseCounts);

export default router;

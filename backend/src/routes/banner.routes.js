import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';
import { getBanners, getAllBanners, createBanner, updateBanner, deleteBanner, trackClick } from '../controllers/banner.controller.js';

const router = Router();

router.get('/', getBanners);
router.post('/:id/click', trackClick);
router.get('/all', protect, restrictTo('admin'), getAllBanners);
router.post('/', protect, restrictTo('admin'), upload.single('image'), createBanner);
router.put('/:id', protect, restrictTo('admin'), upload.single('image'), updateBanner);
router.delete('/:id', protect, restrictTo('admin'), deleteBanner);

export default router;

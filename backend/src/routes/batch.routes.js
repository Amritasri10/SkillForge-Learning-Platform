import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';
import { getAllBatches, getBatch, createBatch, updateBatch, deleteBatch, getBatchContent } from '../controllers/batch.controller.js';

const router = Router();

router.get('/', getAllBatches);
router.get('/:id', getBatch);
router.get('/:id/content', protect, getBatchContent);
router.post('/', protect, restrictTo('instructor', 'admin'), upload.single('thumbnail'), createBatch);
router.put('/:id', protect, restrictTo('instructor', 'admin'), upload.single('thumbnail'), updateBatch);
router.delete('/:id', protect, restrictTo('admin'), deleteBatch);

export default router;

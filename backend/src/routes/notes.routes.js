import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';
import { getNotes, getNote, createNote, updateNote, deleteNote, downloadNote } from '../controllers/notes.controller.js';

const router = Router();

router.get('/', protect, getNotes);
router.get('/:id', protect, getNote);
router.get('/:id/download', protect, downloadNote);
router.post('/', protect, restrictTo('instructor', 'admin'), upload.single('file'), createNote);
router.put('/:id', protect, restrictTo('instructor', 'admin'), upload.single('file'), updateNote);
router.delete('/:id', protect, restrictTo('admin'), deleteNote);

export default router;

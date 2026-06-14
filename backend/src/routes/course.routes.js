import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';
import { getAllCourses, getCourse, createCourse, updateCourse, deleteCourse, searchCourses, getEnrolledCourses, rateCourse } from '../controllers/course.controller.js';

const router = Router();

router.get('/', getAllCourses);
router.get('/search', searchCourses);
router.get('/enrolled', protect, getEnrolledCourses);
router.get('/:id', getCourse);
router.post('/', protect, restrictTo('instructor', 'admin'), upload.single('thumbnail'), createCourse);
router.put('/:id', protect, restrictTo('instructor', 'admin'), upload.single('thumbnail'), updateCourse);
router.delete('/:id', protect, restrictTo('admin'), deleteCourse);
router.post('/:id/rate', protect, rateCourse);

export default router;

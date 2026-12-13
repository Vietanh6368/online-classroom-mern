import express from 'express';
import {
  enrollCourse,
  getMyEnrolledCourses,
  getStudentsInCourse
} from '../controllers/enrollmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('student'), enrollCourse);
router.get('/my-courses', protect, authorize('student'), getMyEnrolledCourses);
router.get('/course/:courseId', protect, authorize('teacher', 'admin'), getStudentsInCourse);

export default router;
import express from 'express';
import {
  createAssignment,
  getAssignmentsByCourse,
  submitAssignment,
  gradeSubmission
} from '../controllers/assignmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('teacher'), createAssignment);
router.get('/course/:courseId', protect, getAssignmentsByCourse);
router.post('/:id/submit', protect, authorize('student'), upload.single('file'), submitAssignment);
router.put('/:id/grade/:submissionId', protect, authorize('teacher'), gradeSubmission);

export default router;
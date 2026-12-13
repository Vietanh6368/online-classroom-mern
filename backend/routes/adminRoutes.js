import express from 'express';
import {
  getAllUsers,
  toggleLockUser,
  adminDeleteCourse
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin')); // Tất cả route bên dưới đều bắt buộc là Admin

router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-lock', toggleLockUser);
router.delete('/courses/:id', adminDeleteCourse);

export default router;
import User from '../models/User.js';
import Course from '../models/Course.js';

// Lấy danh sách toàn bộ người dùng (trừ password)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Khóa / Mở khóa tài khoản người dùng
export const toggleLockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Không thể khóa tài khoản Admin' });
    }

    user.isLocked = !user.isLocked;
    await user.save();
    res.json({ 
      message: user.isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', 
      user 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin xóa bất kỳ khóa học nào vi phạm
export const adminDeleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    await course.deleteOne();
    res.json({ message: 'Admin đã xóa khóa học' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
import Course from '../models/Course.js';

// Lấy tất cả khóa học đang mở (Ai cũng xem được)
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate('teacher', 'name email');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lấy chi tiết 1 khóa học (kèm tài liệu)
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email');
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Giảng viên tạo khóa học mới
export const createCourse = async (req, res) => {
  try {
    const { title, description } = req.body;
    const course = await Course.create({
      title,
      description,
      teacher: req.user._id
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Giảng viên cập nhật khóa học của mình
export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    if (course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không phải giảng viên của lớp này' });
    }

    course.title = req.body.title || course.title;
    course.description = req.body.description || course.description;
    const updated = await course.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Giảng viên xóa khóa học của mình
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    if (course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không phải giảng viên của lớp này' });
    }

    await course.deleteOne();
    res.json({ message: 'Đã xóa khóa học thành công' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Giảng viên đăng tải tài liệu (PDF file, Video link hoặc Bài đọc)
export const addMaterial = async (req, res) => {
  try {
    const { title, type, url, content } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    if (course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền thêm tài liệu lớp này' });
    }

    // Nếu giảng viên upload file PDF từ máy tính
    let materialUrl = url;
    if (type === 'pdf' && req.file) {
      materialUrl = `/uploads/${req.file.filename}`;
    }

    course.materials.push({
      title,
      type,
      url: materialUrl,
      content
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
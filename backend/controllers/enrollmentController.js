import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';

// Sinh viên ghi danh (Enroll) vào khóa học
export const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const exists = await Enrollment.findOne({ student: req.user._id, course: courseId });
    if (exists) {
      return res.status(400).json({ message: 'Bạn đã ghi danh vào khóa học này rồi' });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId
    });
    res.status(201).json(enrollment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sinh viên xem danh sách các khóa học mình đã ghi danh
export const getMyEnrolledCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: { path: 'teacher', select: 'name email' }
      });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Giảng viên xem danh sách sinh viên đã ghi danh vào khóa học của mình
export const getStudentsInCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });

    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email createdAt');
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
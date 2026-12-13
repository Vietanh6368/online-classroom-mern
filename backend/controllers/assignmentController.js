import Assignment from '../models/Assignment.js';

// Giảng viên tạo bài tập mới cho khóa học
export const createAssignment = async (req, res) => {
  try {
    const { courseId, title, description, dueDate } = req.body;
    const assignment = await Assignment.create({
      course: courseId,
      title,
      description,
      dueDate
    });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lấy danh sách bài tập của 1 khóa học
export const getAssignmentsByCourse = async (req, res) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId })
      .populate('submissions.student', 'name email');
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sinh viên nộp bài tập (Upload file hoặc nhập text)
export const submitAssignment = async (req, res) => {
  try {
    const { textContent } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Không tìm thấy bài tập' });

    const fileUrl = req.file ? `/uploads/${req.file.filename}` : '';

    // Kiểm tra xem sinh viên đã nộp trước đó chưa -> nếu có thì cập nhật bài nộp mới
    const existingIndex = assignment.submissions.findIndex(
      (sub) => sub.student.toString() === req.user._id.toString()
    );

    if (existingIndex !== -1) {
      assignment.submissions[existingIndex].textContent = textContent || assignment.submissions[existingIndex].textContent;
      if (fileUrl) assignment.submissions[existingIndex].fileUrl = fileUrl;
      assignment.submissions[existingIndex].submittedAt = Date.now();
    } else {
      assignment.submissions.push({
        student: req.user._id,
        fileUrl,
        textContent
      });
    }

    await assignment.save();
    res.json({ message: 'Nộp bài thành công', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Giảng viên chấm điểm bài nộp của sinh viên
export const gradeSubmission = async (req, res) => {
  try {
    const { grade, feedback } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Không tìm thấy bài tập' });

    const submission = assignment.submissions.id(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: 'Không tìm thấy bài nộp' });

    submission.grade = grade;
    submission.feedback = feedback || '';

    await assignment.save();
    res.json({ message: 'Đã chấm điểm thành công', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
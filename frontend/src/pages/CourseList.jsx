import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchCourses();
    if (user?.role === 'student') {
      fetchMyEnrollments();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      const { data } = await axiosClient.get('/courses');
      setCourses(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyEnrollments = async () => {
    try {
      const { data } = await axiosClient.get('/enrollments/my-courses');
      setEnrolledIds(data.map((item) => item.course?._id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await axiosClient.post('/enrollments', { courseId });
      alert('Ghi danh thành công!');
      fetchMyEnrollments();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi ghi danh');
    }
  };

  return (
    <div>
      <h2 className="mb-4">Danh sách Khóa học Trực tuyến</h2>
      <div className="row">
        {courses.map((course) => {
          const isEnrolled = enrolledIds.includes(course._id);
          return (
            <div className="col-md-4 mb-4" key={course._id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{course.title}</h5>
                  <h6 className="card-subtitle mb-2 text-muted">
                    Giảng viên: {course.teacher?.name}
                  </h6>
                  <p className="card-text flex-grow-1">{course.description}</p>

                  {user ? (
                    user.role === 'student' ? (
                      isEnrolled ? (
                        <Link to={`/courses/${course._id}`} className="btn btn-success w-100">
                          Vào học ngay
                        </Link>
                      ) : (
                        <button
                          className="btn btn-primary w-100"
                          onClick={() => handleEnroll(course._id)}
                        >
                          Ghi danh vào lớp
                        </button>
                      )
                    ) : (
                      <Link to={`/courses/${course._id}`} className="btn btn-outline-primary w-100">
                        Xem chi tiết lớp
                      </Link>
                    )
                  ) : (
                    <Link to="/login" className="btn btn-outline-secondary w-100">
                      Đăng nhập để tham gia
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {courses.length === 0 && <p className="text-muted">Chưa có khóa học nào được tạo.</p>}
      </div>
    </div>
  );
};

export default CourseList;
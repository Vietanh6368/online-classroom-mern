import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const StudentDashboard = () => {
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const { data } = await axiosClient.get('/enrollments/my-courses');
        setEnrollments(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMyCourses();
  }, []);

  return (
    <div>
      <h2 className="mb-4">Khóa học của tôi</h2>
      <div className="row">
        {enrollments.map((item) =>
          item.course ? (
            <div className="col-md-4 mb-3" key={item._id}>
              <div className="card shadow-sm h-100">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{item.course.title}</h5>
                  <p className="text-muted small">Giảng viên: {item.course.teacher?.name}</p>
                  <p className="card-text flex-grow-1">{item.course.description}</p>
                  <Link to={`/courses/${item.course._id}`} className="btn btn-primary w-100">
                    Vào lớp học
                  </Link>
                </div>
              </div>
            </div>
          ) : null
        )}
        {enrollments.length === 0 && (
          <p>
            Bạn chưa ghi danh khóa học nào. <Link to="/">Xem danh sách khóa học</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
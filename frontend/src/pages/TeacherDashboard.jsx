import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const TeacherDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const { data } = await axiosClient.get('/courses');
      setCourses(data.filter((c) => c.teacher?._id === user?._id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/courses', { title, description });
      setTitle('');
      setDescription('');
      fetchMyCourses();
      alert('Tạo khóa học thành công!');
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo khóa học');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Bạn có chắc muốn xóa khóa học này?')) return;
    try {
      await axiosClient.delete(`/courses/${courseId}`);
      fetchMyCourses();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa khóa học');
    }
  };

  return (
    <div>
      <h2 className="mb-4">Quản lý Giảng dạy</h2>

      <div className="card p-3 mb-4 shadow-sm">
        <h5>+ Tạo khóa học mới</h5>
        <form onSubmit={handleCreateCourse}>
          <div className="mb-2">
            <input
              type="text"
              className="form-control"
              placeholder="Tên khóa học (VD: Lập trình Web MERN Stack)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="mb-2">
            <textarea
              className="form-control"
              placeholder="Mô tả nội dung khóa học..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Tạo khóa học</button>
        </form>
      </div>

      <h4>Các lớp học bạn đang phụ trách ({courses.length})</h4>
      <div className="row">
        {courses.map((course) => (
          <div className="col-md-4 mb-3" key={course._id}>
            <div className="card h-100 shadow-sm">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{course.title}</h5>
                <p className="card-text flex-grow-1">{course.description}</p>
                <div className="d-flex gap-2">
                  <Link to={`/courses/${course._id}`} className="btn btn-success flex-grow-1">
                    Quản lý nội dung
                  </Link>
                  <button
                    className="btn btn-outline-danger"
                    onClick={() => handleDeleteCourse(course._id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeacherDashboard;
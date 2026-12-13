import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const userRes = await axiosClient.get('/admin/users');
      setUsers(userRes.data);
      const courseRes = await axiosClient.get('/courses');
      setCourses(courseRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleLock = async (userId) => {
    try {
      await axiosClient.patch(`/admin/users/${userId}/toggle-lock`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thao tác');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Xóa khóa học này khỏi hệ thống?')) return;
    try {
      await axiosClient.delete(`/admin/courses/${courseId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa khóa học');
    }
  };

  return (
    <div>
      <h2 className="mb-4">Bảng điều khiển Quản trị viên (Admin)</h2>

      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-dark text-white fw-bold">
          Quản lý Người dùng ({users.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge bg-secondary">{u.role}</span>
                  </td>
                  <td>
                    {u.isLocked ? (
                      <span className="badge bg-danger">Đã khóa</span>
                    ) : (
                      <span className="badge bg-success">Hoạt động</span>
                    )}
                  </td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        className={`btn btn-sm ${u.isLocked ? 'btn-success' : 'btn-warning'}`}
                        onClick={() => handleToggleLock(u._id)}
                      >
                        {u.isLocked ? 'Mở khóa' : 'Khóa tài khoản'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white fw-bold">
          Giám sát Toàn bộ Khóa học ({courses.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Tên khóa học</th>
                <th>Giảng viên</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.teacher?.name}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteCourse(c._id)}
                    >
                      Xóa khóa học
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
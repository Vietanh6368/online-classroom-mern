import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary mb-4">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">Online Classroom</Link>
        <div className="collapse navbar-collapse show">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">Danh sách Khóa học</Link>
            </li>
            {user?.role === 'student' && (
              <li className="nav-item">
                <Link className="nav-link" to="/student">Lớp học của tôi</Link>
              </li>
            )}
            {user?.role === 'teacher' && (
              <li className="nav-item">
                <Link className="nav-link" to="/teacher">Quản lý Giảng dạy</Link>
              </li>
            )}
            {user?.role === 'admin' && (
              <li className="nav-item">
                <Link className="nav-link" to="/admin">Quản trị Hệ thống</Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center text-white">
            {user ? (
              <>
                <span className="me-3">
                  Xin chào, <strong>{user.name}</strong> ({user.role})
                </span>
                <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-light btn-sm me-2" to="/login">Đăng nhập</Link>
                <Link className="btn btn-light btn-sm text-primary" to="/register">Đăng ký</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
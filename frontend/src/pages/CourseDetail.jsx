import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);

  // State form Giảng viên thêm tài liệu
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState('reading');
  const [matUrl, setMatUrl] = useState('');
  const [matContent, setMatContent] = useState('');
  const [matFile, setMatFile] = useState(null);

  // State form Giảng viên tạo bài tập
  const [assTitle, setAssTitle] = useState('');
  const [assDesc, setAssDesc] = useState('');
  const [assDueDate, setAssDueDate] = useState('');

  // State Sinh viên nộp bài
  const [submitText, setSubmitText] = useState({});
  const [submitFile, setSubmitFile] = useState({});

  // State Giảng viên chấm điểm
  const [gradeInputs, setGradeInputs] = useState({});

  const isOwnerTeacher = user?.role === 'teacher' && course?.teacher?._id === user?._id;

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const courseRes = await axiosClient.get(`/courses/${id}`);
      setCourse(courseRes.data);

      const assRes = await axiosClient.get(`/assignments/course/${id}`);
      setAssignments(assRes.data);

      if (user?.role === 'teacher' || user?.role === 'admin') {
        const stuRes = await axiosClient.get(`/enrollments/course/${id}`);
        setStudents(stuRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Giảng viên đăng tải tài liệu
  const handleAddMaterial = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('title', matTitle);
      formData.append('type', matType);
      if (matType === 'pdf' && matFile) formData.append('file', matFile);
      if (matType === 'video') formData.append('url', matUrl);
      if (matType === 'reading') formData.append('content', matContent);

      await axiosClient.post(`/courses/${id}/materials`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Đã thêm tài liệu!');
      setMatTitle('');
      setMatUrl('');
      setMatContent('');
      setMatFile(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm tài liệu');
    }
  };

  // Giảng viên tạo bài tập
  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/assignments', {
        courseId: id,
        title: assTitle,
        description: assDesc,
        dueDate: assDueDate
      });
      alert('Đã giao bài tập mới!');
      setAssTitle('');
      setAssDesc('');
      setAssDueDate('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo bài tập');
    }
  };

  // Sinh viên nộp bài tập
  const handleSubmitAssignment = async (assignmentId) => {
    try {
      const formData = new FormData();
      if (submitText[assignmentId]) formData.append('textContent', submitText[assignmentId]);
      if (submitFile[assignmentId]) formData.append('file', submitFile[assignmentId]);

      await axiosClient.post(`/assignments/${assignmentId}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Nộp bài thành công!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi nộp bài');
    }
  };

  // Giảng viên chấm điểm
  const handleGrade = async (assignmentId, submissionId) => {
    try {
      const current = gradeInputs[submissionId] || {};
      await axiosClient.put(`/assignments/${assignmentId}/grade/${submissionId}`, {
        grade: current.grade,
        feedback: current.feedback
      });
      alert('Đã lưu điểm!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi chấm điểm');
    }
  };

  if (!course) return <p>Đang tải dữ liệu khóa học...</p>;

  return (
    <div>
      <div className="bg-light p-4 rounded mb-4 border">
        <h2>{course.title}</h2>
        <p className="text-muted mb-1">Giảng viên: <strong>{course.teacher?.name}</strong></p>
        <p className="mb-0">{course.description}</p>
      </div>

      {/* PHẦN 1: TÀI LIỆU HỌC TẬP */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white fw-bold">
          1. Tài liệu học tập (PDF, Video, Bài đọc)
        </div>
        <div className="card-body">
          {course.materials?.length === 0 && <p className="text-muted">Chưa có tài liệu nào.</p>}
          <ul className="list-group mb-3">
            {course.materials?.map((mat) => (
              <li className="list-group-item" key={mat._id}>
                <span className="badge bg-info text-dark me-2 text-uppercase">{mat.type}</span>
                <strong>{mat.title}</strong>
                {mat.type === 'pdf' && mat.url && (
                  <a
                    href={`http://localhost:5000${mat.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-danger ms-3"
                  >
                    Mở / Tải PDF
                  </a>
                )}
                {mat.type === 'video' && mat.url && (
                  <a
                    href={mat.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-primary ms-3"
                  >
                    Xem Video
                  </a>
                )}
                {mat.type === 'reading' && (
                  <p className="mt-2 mb-0 p-2 bg-light rounded border">{mat.content}</p>
                )}
              </li>
            ))}
          </ul>

          {isOwnerTeacher && (
            <form onSubmit={handleAddMaterial} className="border-top pt-3">
              <h6>+ Đăng tải tài liệu mới</h6>
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Tiêu đề tài liệu"
                    value={matTitle}
                    onChange={(e) => setMatTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <select className="form-select" value={matType} onChange={(e) => setMatType(e.target.value)}>
                    <option value="reading">Bài đọc (Văn bản)</option>
                    <option value="video">Link Video (YouTube...)</option>
                    <option value="pdf">File PDF (Upload)</option>
                  </select>
                </div>
                <div className="col-md-5">
                  {matType === 'reading' && (
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Nội dung bài đọc..."
                      value={matContent}
                      onChange={(e) => setMatContent(e.target.value)}
                      required
                    />
                  )}
                  {matType === 'video' && (
                    <input
                      type="url"
                      className="form-control"
                      placeholder="Dán link video (https://...)"
                      value={matUrl}
                      onChange={(e) => setMatUrl(e.target.value)}
                      required
                    />
                  )}
                  {matType === 'pdf' && (
                    <input
                      type="file"
                      accept=".pdf"
                      className="form-control"
                      onChange={(e) => setMatFile(e.target.files[0])}
                      required
                    />
                  )}
                </div>
              </div>
              <button type="submit" className="btn btn-sm btn-primary mt-2">Thêm tài liệu</button>
            </form>
          )}
        </div>
      </div>

      {/* PHẦN 2: BÀI TẬP & CHẤM ĐIỂM */}
      <div className="card mb-4">
        <div className="card-header bg-success text-white fw-bold">
          2. Bài tập & Nộp bài
        </div>
        <div className="card-body">
          {isOwnerTeacher && (
            <form onSubmit={handleCreateAssignment} className="mb-4 p-3 bg-light border rounded">
              <h6>+ Tạo bài tập mới cho lớp</h6>
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Tên bài tập"
                    value={assTitle}
                    onChange={(e) => setAssTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Yêu cầu chi tiết..."
                    value={assDesc}
                    onChange={(e) => setAssDesc(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="date"
                    className="form-control"
                    value={assDueDate}
                    onChange={(e) => setAssDueDate(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-sm btn-success mt-2">Giao bài tập</button>
            </form>
          )}

          {assignments.length === 0 && <p className="text-muted">Chưa có bài tập nào.</p>}
          {assignments.map((ass) => {
            const mySub = ass.submissions?.find((s) => s.student?._id === user?._id);
            return (
              <div className="border rounded p-3 mb-3" key={ass._id}>
                <h5>{ass.title}</h5>
                <p className="mb-1">{ass.description}</p>
                {ass.dueDate && (
                  <small className="text-danger d-block mb-2">
                    Hạn nộp: {new Date(ass.dueDate).toLocaleDateString('vi-VN')}
                  </small>
                )}

                {/* GIAO DIỆN NỘP BÀI CỦA SINH VIÊN */}
                {user?.role === 'student' && (
                  <div className="bg-light p-3 rounded mt-2">
                    {mySub ? (
                      <div className="alert alert-info py-2">
                        <strong>Trạng thái:</strong> Đã nộp bài lúc{' '}
                        {new Date(mySub.submittedAt).toLocaleString('vi-VN')} <br />
                        <strong>Điểm số:</strong>{' '}
                        {mySub.grade !== null ? (
                          <span className="badge bg-success fs-6">{mySub.grade} / 10</span>
                        ) : (
                          <span className="badge bg-warning text-dark">Chờ giảng viên chấm</span>
                        )}
                        {mySub.feedback && <div className="mt-1">Nhận xét: {mySub.feedback}</div>}
                      </div>
                    ) : null}

                    <div className="row g-2 align-items-center">
                      <div className="col-md-5">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Nhập câu trả lời hoặc link bài làm..."
                          value={submitText[ass._id] || ''}
                          onChange={(e) =>
                            setSubmitText({ ...submitText, [ass._id]: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="file"
                          className="form-control form-control-sm"
                          onChange={(e) =>
                            setSubmitFile({ ...submitFile, [ass._id]: e.target.files[0] })
                          }
                        />
                      </div>
                      <div className="col-md-3">
                        <button
                          className="btn btn-sm btn-primary w-100"
                          onClick={() => handleSubmitAssignment(ass._id)}
                        >
                          {mySub ? 'Nộp lại bài' : 'Nộp bài'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* GIAO DIỆN CHẤM ĐIỂM CỦA GIẢNG VIÊN */}
                {isOwnerTeacher && (
                  <div className="mt-3">
                    <h6>Danh sách bài đã nộp ({ass.submissions?.length || 0}):</h6>
                    {ass.submissions?.map((sub) => (
                      <div className="border p-2 mb-2 rounded bg-light" key={sub._id}>
                        <div className="d-flex justify-content-between">
                          <strong>{sub.student?.name} ({sub.student?.email})</strong>
                          <span>
                            Điểm hiện tại:{' '}
                            <strong>{sub.grade !== null ? `${sub.grade}/10` : 'Chưa chấm'}</strong>
                          </span>
                        </div>
                        {sub.textContent && <p className="mb-1">Nội dung: {sub.textContent}</p>}
                        {sub.fileUrl && (
                          <a
                            href={`http://localhost:5000${sub.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="d-block mb-2"
                          >
                            Tải file bài làm của sinh viên
                          </a>
                        )}
                        <div className="row g-2 mt-1">
                          <div className="col-md-2">
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.5"
                              className="form-control form-control-sm"
                              placeholder="Điểm (0-10)"
                              onChange={(e) =>
                                setGradeInputs({
                                  ...gradeInputs,
                                  [sub._id]: {
                                    ...gradeInputs[sub._id],
                                    grade: e.target.value
                                  }
                                })
                              }
                            />
                          </div>
                          <div className="col-md-7">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Nhận xét bài làm..."
                              onChange={(e) =>
                                setGradeInputs({
                                  ...gradeInputs,
                                  [sub._id]: {
                                    ...gradeInputs[sub._id],
                                    feedback: e.target.value
                                  }
                                })
                              }
                            />
                          </div>
                          <div className="col-md-3">
                            <button
                              className="btn btn-sm btn-success w-100"
                              onClick={() => handleGrade(ass._id, sub._id)}
                            >
                              Lưu điểm
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* PHẦN 3: DANH SÁCH SINH VIÊN GHI DANH (CHỈ GIẢNG VIÊN / ADMIN THẤY) */}
      {(user?.role === 'teacher' || user?.role === 'admin') && (
        <div className="card">
          <div className="card-header bg-dark text-white fw-bold">
            3. Danh sách Sinh viên đã ghi danh ({students.length})
          </div>
          <div className="card-body">
            <ul className="list-group">
              {students.map((item) => (
                <li className="list-group-item d-flex justify-content-between" key={item._id}>
                  <span>{item.student?.name} - {item.student?.email}</span>
                  <small className="text-muted">
                    Ngày tham gia: {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                  </small>
                </li>
              ))}
              {students.length === 0 && <p className="text-muted mb-0">Chưa có sinh viên nào.</p>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
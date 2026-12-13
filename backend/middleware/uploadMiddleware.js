import multer from 'multer';
import path from 'path';

// Cấu hình nơi lưu và đặt tên file khi upload
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    // Giữ nguyên đuôi file gốc và thêm timestamp để tránh trùng tên
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

export default upload;
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token = req.headers.authorization;

  if (token && token.startsWith('Bearer')) {
    try {
      token = token.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ message: 'Tài khoản không tồn tại' });
      }
      if (req.user.isLocked) {
        return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa bởi Admin' });
      }
      next();
    } catch (error) {
      res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
    }
  } else {
    res.status(401).json({ message: 'Không có quyền truy cập, thiếu Token' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Vai trò '${req.user.role}' không có quyền thực hiện chức năng này` 
      });
    }
    next();
  };
};
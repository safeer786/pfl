import jwt from 'jsonwebtoken';
import BlacklistedToken from '../models/blacklistedTokens.js';

const adminAuth = async (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access Denied' });

  const isBlacklisted = await BlacklistedToken.findOne({ token });
  if (isBlacklisted) {
    return res
      .status(401)
      .json({ message: 'Session expired, please log in again' });
  }
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    if (verified.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access only' });
    }
    req.admin = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

export default adminAuth;

import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import { Ban } from '../models/banModel.js';
export const userAuth = async (req, res, next) => {
  const token = req.header('Authorization');

  try {
    if (!token || !token.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ message: 'Access denied. No valid token provided.' });
    }

    const tokenValue = token.split(' ')[1];
    let decoded;

    try {
      decoded = jwt.verify(tokenValue, process.env.JWT_SECRET, {
        ignoreExpiration: req.path === '/refresh-token',
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError' && req.path === '/refresh-token') {
        decoded = jwt.decode(tokenValue);
      } else {
        throw error;
      }
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }
    const ban = await Ban.isUserBanned(user._id);
    if (ban) {
      return res.status(403).json({
        message: 'Access denied. You are currently banned.',
        reason: ban.reason,
        bannedAt: ban.bannedAt,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log('🚀 ~ userAuth ~ error:', error);
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

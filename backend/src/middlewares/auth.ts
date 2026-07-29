import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { verifyToken } from '../utils/generateToken';
import { User } from '../models/User';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

/**
 * Verifies the Bearer token, confirms the user still exists, and
 * attaches a minimal { id, role } object to req.user for downstream
 * authorization checks.
 */
export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Not authenticated. Please log in.');
    }

    const token = header.split(' ')[1];
    const decoded = verifyToken(token);

    const user = await User.findById(decoded.userId);
    if (!user) {
      throw ApiError.unauthorized('User belonging to this token no longer exists.');
    }

    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (error) {
    next(ApiError.unauthorized('Invalid or expired token.'));
  }
};

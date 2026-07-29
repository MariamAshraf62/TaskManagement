import { Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { Role } from '../constants/roles';
import { AuthRequest } from './auth';

/**
 * Restricts a route to one or more roles. Must run after `protect`,
 * since it relies on req.user being set.
 * Usage: router.post('/', protect, authorize('admin'), controller)
 */
export const authorize = (...allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Not authenticated.'));
    }
    if (!allowedRoles.includes(req.user.role as Role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action.'));
    }
    next();
  };
};

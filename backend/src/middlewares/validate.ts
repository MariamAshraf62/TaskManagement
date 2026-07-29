import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError';

/**
 * Runs after express-validator's chain of checks. Collects any
 * validation errors and forwards a single, well-formatted ApiError
 * instead of letting each route handle validation individually.
 */
export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const formatted = errors.array().map((err) => ({
    field: 'path' in err ? err.path : undefined,
    message: err.msg,
  }));

  next(ApiError.badRequest('Validation failed', formatted));
};

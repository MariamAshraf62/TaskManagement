import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';

/**
 * Single place where every error in the app is turned into an HTTP
 * response. Controllers/services just `throw` (or call next(err));
 * they never format error responses themselves.
 */
export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let details: unknown;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof Error) {
    // Mongoose duplicate key error
    if ((err as any).code === 11000) {
      statusCode = 409;
      message = 'Duplicate value for a unique field.';
      details = (err as any).keyValue;
    } else if (err.name === 'ValidationError') {
      statusCode = 400;
      message = 'Validation failed';
      details = (err as any).errors;
    } else if (err.name === 'CastError') {
      statusCode = 400;
      message = 'Invalid identifier format.';
    } else {
      message = env.isProduction ? 'Internal Server Error' : err.message;
    }
  }

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.isProduction ? {} : { stack: err instanceof Error ? err.stack : undefined }),
  });
};

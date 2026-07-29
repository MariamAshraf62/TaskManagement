import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { sendResponse } from '../utils/ApiResponse';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../middlewares/auth';

export const register = asyncHandler(async (req, res: Response) => {
  const result = await authService.register(req.body);
  sendResponse(res, 201, 'Account created successfully.', result);
});

export const login = asyncHandler(async (req, res: Response) => {
  const result = await authService.login(req.body);
  sendResponse(res, 200, 'Logged in successfully.', result);
});

export const logout = asyncHandler(async (req, res: Response) => {
  // JWT is stateless: "logout" is a client-side action (discard the token).
  // This endpoint exists for a consistent API surface / future blacklist support.
  sendResponse(res, 200, 'Logged out successfully.');
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await authService.getProfile(req.user!.id);
  sendResponse(res, 200, 'Profile fetched successfully.', user);
});

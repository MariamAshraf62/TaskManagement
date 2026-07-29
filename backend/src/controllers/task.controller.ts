import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { sendResponse } from '../utils/ApiResponse';
import { taskService } from '../services/task.service';
import { AuthRequest } from '../middlewares/auth';

export const createTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await taskService.create(req.body, req.user!);
  sendResponse(res, 201, 'Task created successfully.', task);
});

export const listTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { items, meta } = await taskService.list(req, req.user!);
  sendResponse(res, 200, 'Tasks fetched successfully.', items, meta);
});

export const getTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await taskService.getById(req.params.id, req.user!);
  sendResponse(res, 200, 'Task fetched successfully.', task);
});

export const updateTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await taskService.update(req.params.id, req.body, req.user!);
  sendResponse(res, 200, 'Task updated successfully.', task);
});

export const deleteTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  await taskService.remove(req.params.id, req.user!);
  sendResponse(res, 200, 'Task deleted successfully.');
});

export const assignTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await taskService.assign(req.params.id, req.body.assigneeId, req.user!);
  sendResponse(res, 200, 'Task assigned successfully.', task);
});

export const getDashboardStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const stats = await taskService.getDashboardStats(req.user!);
  sendResponse(res, 200, 'Dashboard stats fetched successfully.', stats);
});

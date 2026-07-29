import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { sendResponse } from '../utils/ApiResponse';
import { projectService } from '../services/project.service';
import { AuthRequest } from '../middlewares/auth';

export const createProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await projectService.create(req.body, req.user!);
  sendResponse(res, 201, 'Project created successfully.', project);
});

export const listProjects = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { items, meta } = await projectService.list(req, req.user!);
  sendResponse(res, 200, 'Projects fetched successfully.', items, meta);
});

export const getProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await projectService.getById(req.params.id, req.user!);
  sendResponse(res, 200, 'Project fetched successfully.', project);
});

export const updateProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await projectService.update(req.params.id, req.body, req.user!);
  sendResponse(res, 200, 'Project updated successfully.', project);
});

export const deleteProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  await projectService.remove(req.params.id, req.user!);
  sendResponse(res, 200, 'Project deleted successfully.');
});

export const addMember = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await projectService.addMember(req.params.id, req.body.userId, req.user!);
  sendResponse(res, 200, 'Member added successfully.', project);
});

export const removeMember = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await projectService.removeMember(req.params.id, req.body.userId, req.user!);
  sendResponse(res, 200, 'Member removed successfully.', project);
});

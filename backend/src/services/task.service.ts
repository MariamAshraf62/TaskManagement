import { Request } from 'express';
import { Task } from '../models/Task';
import { Project } from '../models/Project';
import { AuditLog } from '../models/AuditLog';
import { ApiError } from '../utils/ApiError';
import { getPaginationParams, buildMeta } from '../utils/pagination';
import { AUDIT_ACTIONS } from '../constants/auditActions';
import { TASK_STATUS } from '../constants/taskStatus';
import { ROLES } from '../constants/roles';

interface ActingUser {
  id: string;
  role: string;
}

interface CreateTaskInput {
  title: string;
  description?: string;
  project: string;
  assignee?: string | null;
  status?: string;
  priority?: string;
  dueDate?: string | null;
}

async function assertProjectAccess(projectId: string, user: ActingUser) {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found.');

  if (user.role === ROLES.ADMIN) return project;

  const isOwner = project.owner.toString() === user.id;
  const isMember = project.members.some((m) => m.toString() === user.id);
  if (!isOwner && !isMember) {
    throw ApiError.forbidden('You do not have access to this project.');
  }
  return project;
}

async function findTaskOrThrow(id: string) {
  const task = await Task.findById(id);
  if (!task) throw ApiError.notFound('Task not found.');
  return task;
}

/**
 * Editing/deleting a task is more restrictive than just viewing it:
 * - Admins can modify any task.
 * - The project owner can modify every task inside their own project.
 * - A plain member of someone else's project can only modify tasks that
 *   are assigned to them — they can still see every task in the project
 *   (that's covered by assertProjectAccess), just not touch ones that
 *   aren't theirs.
 */
function assertCanModifyTask(
  task: { assignee?: any },
  project: { owner: any },
  user: ActingUser
) {
  if (user.role === ROLES.ADMIN) return;
  if (project.owner.toString() === user.id) return;
  if (task.assignee && task.assignee.toString() === user.id) return;
  throw ApiError.forbidden(
    'You can only edit or delete tasks assigned to you in projects you do not own.'
  );
}

export const taskService = {
  async create(input: CreateTaskInput, user: ActingUser) {
    await assertProjectAccess(input.project, user);

    const task = await Task.create({
      ...input,
      createdBy: user.id,
    });

    await AuditLog.create({
      actor: user.id,
      action: AUDIT_ACTIONS.TASK_CREATED,
      entityType: 'task',
      entityId: task._id,
    });

    return task;
  },

  async list(req: Request, user: ActingUser) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(req);
    const { search, status, priority, project, assignee, overdue } = req.query as Record<
      string,
      string
    >;

    const filter: Record<string, unknown> = {};

    if (project) filter.project = project;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;
    // Partial, case-insensitive match — `$text` only matches whole,
    // stemmed words (e.g. typing "desig" would never match "Design"),
    // which reads as "search is broken" to anyone typing a partial term.
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (overdue === 'true') {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $ne: TASK_STATUS.DONE };
    }

    // Members only see tasks in projects they belong to, unless they
    // explicitly filtered by a single project (access to that project is
    // still verified separately via assertProjectAccess on direct reads).
    // Admins see tasks across every project.
    if (user.role !== ROLES.ADMIN && !project) {
      const accessibleProjects = await Project.find({
        $or: [{ owner: user.id }, { members: user.id }],
      }).select('_id');
      filter.project = { $in: accessibleProjects.map((p) => p._id) };
    }

    const [items, total] = await Promise.all([
      Task.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('assignee', 'name email')
        .populate('project', 'name owner')
        .populate('createdBy', 'name email'),
      Task.countDocuments(filter),
    ]);

    return { items, meta: buildMeta(total, page, limit) };
  },

  async getById(id: string, user: ActingUser) {
    const task = await Task.findById(id)
      .populate('assignee', 'name email')
      .populate('project', 'name owner members')
      .populate('createdBy', 'name email');
    if (!task) throw ApiError.notFound('Task not found.');

    await assertProjectAccess((task.project as any)._id ?? task.project, user);
    return task;
  },

  async update(id: string, updates: Partial<CreateTaskInput>, user: ActingUser) {
    const task = await findTaskOrThrow(id);
    const project = await assertProjectAccess(task.project.toString(), user);
    assertCanModifyTask(task, project, user);

    Object.assign(task, updates);
    await task.save();

    await AuditLog.create({
      actor: user.id,
      action: AUDIT_ACTIONS.TASK_UPDATED,
      entityType: 'task',
      entityId: task._id,
    });

    return task;
  },

  async remove(id: string, user: ActingUser) {
    const task = await findTaskOrThrow(id);
    const project = await assertProjectAccess(task.project.toString(), user);
    assertCanModifyTask(task, project, user);

    await task.deleteOne();

    await AuditLog.create({
      actor: user.id,
      action: AUDIT_ACTIONS.TASK_DELETED,
      entityType: 'task',
      entityId: task._id,
    });
  },

  async assign(id: string, assigneeId: string, user: ActingUser) {
    const task = await findTaskOrThrow(id);
    const project = await assertProjectAccess(task.project.toString(), user);
    assertCanModifyTask(task, project, user);

    task.assignee = assigneeId as any;
    await task.save();

    await AuditLog.create({
      actor: user.id,
      action: AUDIT_ACTIONS.TASK_ASSIGNED,
      entityType: 'task',
      entityId: task._id,
      metadata: { assigneeId },
    });

    return task;
  },

  async getDashboardStats(user: ActingUser) {
    const projectFilter =
      user.role === ROLES.ADMIN ? {} : { $or: [{ owner: user.id }, { members: user.id }] };
    const accessibleProjects = await Project.find(projectFilter).select('_id');
    const projectIds = accessibleProjects.map((p) => p._id);

    const [totalProjects, totalTasks, completedTasks, pendingTasks, overdueTasks, recentTasks] =
      await Promise.all([
        Project.countDocuments(projectFilter),
        Task.countDocuments({ project: { $in: projectIds } }),
        Task.countDocuments({ project: { $in: projectIds }, status: TASK_STATUS.DONE }),
        Task.countDocuments({ project: { $in: projectIds }, status: { $ne: TASK_STATUS.DONE } }),
        Task.countDocuments({
          project: { $in: projectIds },
          status: { $ne: TASK_STATUS.DONE },
          dueDate: { $lt: new Date() },
        }),
        Task.find({ project: { $in: projectIds } })
          .sort({ createdAt: -1 })
          .limit(5)
          .populate('project', 'name')
          .populate('assignee', 'name'),
      ]);

    return {
      totalProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      recentTasks,
    };
  },
};

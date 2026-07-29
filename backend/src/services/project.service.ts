import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { AuditLog } from '../models/AuditLog';
import { ApiError } from '../utils/ApiError';
import { getPaginationParams, buildMeta } from '../utils/pagination';
import { AUDIT_ACTIONS } from '../constants/auditActions';
import { ROLES } from '../constants/roles';
import { Request } from 'express';

interface CreateProjectInput {
  name: string;
  description?: string;
}

interface ActingUser {
  id: string;
  role: string;
}

async function findProjectOrThrow(id: string) {
  const project = await Project.findById(id);
  if (!project) throw ApiError.notFound('Project not found.');
  return project;
}

// Works whether the field is still a raw ObjectId, or has been turned
// into a full populated document by `.populate()` — calling `.toString()`
// directly on a populated document does NOT return its id, so we must
// pull `_id` off it first when present.
function idOf(value: any): string {
  if (value && typeof value === 'object' && '_id' in value) {
    return value._id.toString();
  }
  return value.toString();
}

/**
 * Admins can view and manage any project — that's what makes them an
 * Admin, and it's also required for "only Admin can manage members" to
 * make sense (an Admin has to be able to see a project before they can
 * add/remove its members). Regular Members are scoped to projects they
 * own or were added to.
 */
function assertCanView(project: { owner: any; members: any[] }, user: ActingUser) {
  if (user.role === ROLES.ADMIN) return;
  const isOwner = idOf(project.owner) === user.id;
  const isMember = project.members.some((m) => idOf(m) === user.id);
  if (!isOwner && !isMember) {
    throw ApiError.forbidden('You do not have access to this project.');
  }
}

export const projectService = {
  async create(input: CreateProjectInput, owner: ActingUser) {
    const project = await Project.create({
      ...input,
      owner: owner.id,
      members: [owner.id],
    });
    await AuditLog.create({
      actor: owner.id,
      action: AUDIT_ACTIONS.PROJECT_CREATED,
      entityType: 'project',
      entityId: project._id,
    });
    return project;
  },

  async list(req: Request, user: ActingUser) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(req);
    const search = (req.query.search as string) || '';

    // Scoping by ownership/membership already uses `$or`, so a text search
    // that also needs `$or` (name OR description) is combined via `$and`
    // rather than overwriting the same key.
    const scopeFilter: Record<string, unknown> =
      user.role === ROLES.ADMIN ? {} : { $or: [{ owner: user.id }, { members: user.id }] };

    // Partial, case-insensitive match — `$text` only matches whole,
    // stemmed words (e.g. typing "desig" would never match "Design"),
    // which reads as "search is broken" to anyone typing a partial term.
    const searchFilter: Record<string, unknown> = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const filter = search ? { $and: [scopeFilter, searchFilter] } : scopeFilter;

    const [items, total] = await Promise.all([
      Project.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('owner', 'name email')
        .populate('members', 'name email'),
      Project.countDocuments(filter),
    ]);

    return { items, meta: buildMeta(total, page, limit) };
  },

  async getById(id: string, user: ActingUser) {
    const project = await Project.findById(id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
    if (!project) throw ApiError.notFound('Project not found.');
    assertCanView(project, user);
    return project;
  },

  async update(id: string, updates: Partial<CreateProjectInput>, user: ActingUser) {
    const project = await findProjectOrThrow(id);
    assertCanView(project, user);

    if (updates.name !== undefined) project.name = updates.name;
    if (updates.description !== undefined) project.description = updates.description;
    await project.save();

    await AuditLog.create({
      actor: user.id,
      action: AUDIT_ACTIONS.PROJECT_UPDATED,
      entityType: 'project',
      entityId: project._id,
    });

    return project;
  },

  async remove(id: string, user: ActingUser) {
    const project = await findProjectOrThrow(id);
    assertCanView(project, user);

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    await AuditLog.create({
      actor: user.id,
      action: AUDIT_ACTIONS.PROJECT_DELETED,
      entityType: 'project',
      entityId: project._id,
    });
  },

  // Only Admins may manage members, enforced at the route level via
  // `authorize(ROLES.ADMIN)`. assertCanView lets an Admin manage any
  // project's members, and lets an owner/member manage their own — but
  // the route itself is Admin-only, so in practice this always runs as
  // an Admin.
  async addMember(id: string, userId: string, actingUser: ActingUser) {
    const project = await findProjectOrThrow(id);
    assertCanView(project, actingUser);
    if (!project.members.some((m) => m.toString() === userId)) {
      project.members.push(userId as any);
      await project.save();
    }
    await AuditLog.create({
      actor: actingUser.id,
      action: AUDIT_ACTIONS.MEMBER_ADDED,
      entityType: 'project',
      entityId: project._id,
      metadata: { userId },
    });
    return project.populate('members', 'name email');
  },

  async removeMember(id: string, userId: string, actingUser: ActingUser) {
    const project = await findProjectOrThrow(id);
    assertCanView(project, actingUser);
    project.members = project.members.filter((m) => m.toString() !== userId);
    await project.save();
    await AuditLog.create({
      actor: actingUser.id,
      action: AUDIT_ACTIONS.MEMBER_REMOVED,
      entityType: 'project',
      entityId: project._id,
      metadata: { userId },
    });
    return project.populate('members', 'name email');
  },
};

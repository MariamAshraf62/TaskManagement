import { Task, TaskPriority, TaskStatus } from '@/types';

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isOverdue(dueDate?: string | null, status?: TaskStatus): boolean {
  if (!dueDate || status === 'done') return false;
  return new Date(dueDate).getTime() < Date.now();
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/**
 * Mirrors the backend's assertCanModifyTask rule exactly:
 * - Admins can modify any task.
 * - The project owner can modify every task in their own project.
 * - A plain member (not the owner) can only modify tasks assigned to them.
 * This only controls what the UI *offers* — the backend enforces the
 * same rule independently, so this is a UX convenience, not the security
 * boundary itself.
 */
export function canModifyTask(
  task: Task,
  currentUser: { id: string; role: string } | null | undefined
): boolean {
  if (!currentUser) return false;
  if (currentUser.role === 'admin') return true;

  const projectOwnerId = typeof task.project === 'object' ? task.project.owner : undefined;
  if (projectOwnerId && projectOwnerId === currentUser.id) return true;

  return task.assignee?.id === currentUser.id;
}

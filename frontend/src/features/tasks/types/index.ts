import { TaskPriority, TaskStatus } from '@/types';

export interface CreateTaskInput {
  title: string;
  description?: string;
  project: string;
  assignee?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface TaskListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  status?: TaskStatus;
  priority?: TaskPriority;
  project?: string;
  assignee?: string;
  overdue?: boolean;
}

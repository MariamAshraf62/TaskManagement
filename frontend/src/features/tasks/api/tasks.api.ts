import { api } from '@/api/axios';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiEnvelope, DashboardStats, Task } from '@/types';
import { CreateTaskInput, TaskListParams, UpdateTaskInput } from '../types';

export const tasksApi = {
  list: (params: TaskListParams) =>
    api
      .get<ApiEnvelope<Task[]>>(ENDPOINTS.tasks.base, { params })
      .then((res) => ({ items: res.data.data, meta: res.data.meta! })),

  getById: (id: string) =>
    api.get<ApiEnvelope<Task>>(ENDPOINTS.tasks.byId(id)).then((res) => res.data.data),

  create: (payload: CreateTaskInput) =>
    api.post<ApiEnvelope<Task>>(ENDPOINTS.tasks.base, payload).then((res) => res.data.data),

  update: (id: string, payload: UpdateTaskInput) =>
    api.patch<ApiEnvelope<Task>>(ENDPOINTS.tasks.byId(id), payload).then((res) => res.data.data),

  remove: (id: string) => api.delete(ENDPOINTS.tasks.byId(id)),

  assign: (id: string, assigneeId: string) =>
    api
      .patch<ApiEnvelope<Task>>(ENDPOINTS.tasks.assign(id), { assigneeId })
      .then((res) => res.data.data),

  dashboardStats: () =>
    api.get<ApiEnvelope<DashboardStats>>(ENDPOINTS.tasks.dashboard).then((res) => res.data.data),
};

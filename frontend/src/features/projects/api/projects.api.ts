import { api } from '@/api/axios';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiEnvelope, Project } from '@/types';
import { CreateProjectInput, UpdateProjectInput } from '../types';

export interface ProjectListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const projectsApi = {
  list: (params: ProjectListParams) =>
    api
      .get<ApiEnvelope<Project[]>>(ENDPOINTS.projects.base, { params })
      .then((res) => ({ items: res.data.data, meta: res.data.meta! })),

  getById: (id: string) =>
    api.get<ApiEnvelope<Project>>(ENDPOINTS.projects.byId(id)).then((res) => res.data.data),

  create: (payload: CreateProjectInput) =>
    api.post<ApiEnvelope<Project>>(ENDPOINTS.projects.base, payload).then((res) => res.data.data),

  update: (id: string, payload: UpdateProjectInput) =>
    api
      .patch<ApiEnvelope<Project>>(ENDPOINTS.projects.byId(id), payload)
      .then((res) => res.data.data),

  remove: (id: string) => api.delete(ENDPOINTS.projects.byId(id)),

  addMember: (id: string, userId: string) =>
    api
      .post<ApiEnvelope<Project>>(ENDPOINTS.projects.members(id), { userId })
      .then((res) => res.data.data),

  removeMember: (id: string, userId: string) =>
    api
      .delete<ApiEnvelope<Project>>(ENDPOINTS.projects.members(id), { data: { userId } })
      .then((res) => res.data.data),
};

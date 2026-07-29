import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { projectsApi, ProjectListParams } from '../api/projects.api';
import { CreateProjectInput, UpdateProjectInput } from '../types';
import { getErrorMessage } from '@/api/axios';

const PROJECTS_KEY = 'projects';

export function useProjects(params: ProjectListParams) {
  return useQuery({
    queryKey: [PROJECTS_KEY, params],
    queryFn: () => projectsApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useProject(id?: string) {
  return useQuery({
    queryKey: [PROJECTS_KEY, id],
    queryFn: () => projectsApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectInput) => projectsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
      toast.success('Project created.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateProject(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProjectInput) => projectsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
      toast.success('Project updated.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
      toast.success('Project deleted.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useManageMember(id: string) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });

  const addMember = useMutation({
    mutationFn: (userId: string) => projectsApi.addMember(id, userId),
    onSuccess: () => {
      invalidate();
      toast.success('Member added.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const removeMember = useMutation({
    mutationFn: (userId: string) => projectsApi.removeMember(id, userId),
    onSuccess: () => {
      invalidate();
      toast.success('Member removed.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return { addMember, removeMember };
}

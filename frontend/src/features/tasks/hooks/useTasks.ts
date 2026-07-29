import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { tasksApi } from '../api/tasks.api';
import { CreateTaskInput, TaskListParams, UpdateTaskInput } from '../types';
import { getErrorMessage } from '@/api/axios';

const TASKS_KEY = 'tasks';
const DASHBOARD_KEY = 'dashboard-stats';

export function useTasks(params: TaskListParams) {
  return useQuery({
    queryKey: [TASKS_KEY, params],
    queryFn: () => tasksApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useTask(id?: string) {
  return useQuery({
    queryKey: [TASKS_KEY, id],
    queryFn: () => tasksApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: [DASHBOARD_KEY],
    queryFn: () => tasksApi.dashboardStats(),
  });
}

function useInvalidateTasks() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: [TASKS_KEY] });
    queryClient.invalidateQueries({ queryKey: [DASHBOARD_KEY] });
  };
}

export function useCreateTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: (payload: CreateTaskInput) => tasksApi.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success('Task created.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTask(id: string) {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: (payload: UpdateTaskInput) => tasksApi.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Task updated.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Task deleted.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useAssignTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: ({ id, assigneeId }: { id: string; assigneeId: string }) =>
      tasksApi.assign(id, assigneeId),
    onSuccess: () => {
      invalidate();
      toast.success('Task assigned.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

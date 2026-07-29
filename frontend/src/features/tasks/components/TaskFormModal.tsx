import { Modal } from '@/components/modals/Modal';
import { TaskForm } from './TaskForm';
import { useCreateTask, useUpdateTask } from '../hooks/useTasks';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { Task } from '@/types';
import { TaskFormValues } from '../schemas';

export function TaskFormModal({
  isOpen,
  onClose,
  task,
  defaultProjectId,
}: {
  isOpen: boolean;
  onClose: () => void;
  task?: Task;
  defaultProjectId?: string;
}) {
  const { data: projectsData } = useProjects({ page: 1, limit: 100 });
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask(task?._id || '');
  const isEdit = Boolean(task);
  const mutation = isEdit ? updateMutation : createMutation;

  const handleSubmit = (values: TaskFormValues) => {
    const payload = {
      ...values,
      assignee: values.assignee || null,
      dueDate: values.dueDate || null,
    };
    mutation.mutate(payload, { onSuccess: onClose });
  };

  const taskProjectId =
    typeof task?.project === 'string' ? task.project : task?.project?._id;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'New task'}
      description={isEdit ? 'Update task details.' : 'Add a new task to a project.'}
      size="lg"
    >
      <TaskForm
        projects={projectsData?.items || []}
        lockProject={Boolean(defaultProjectId) || isEdit}
        defaultValues={
          task
            ? {
                title: task.title,
                description: task.description,
                project: taskProjectId,
                assignee: task.assignee?.id || '',
                status: task.status,
                priority: task.priority,
                dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
              }
            : defaultProjectId
              ? { project: defaultProjectId }
              : undefined
        }
        onSubmit={handleSubmit}
        isLoading={mutation.isPending}
        submitLabel={isEdit ? 'Save changes' : 'Create task'}
      />
    </Modal>
  );
}

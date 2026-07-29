import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, TextArea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { taskSchema, TaskFormValues } from '../schemas';
import { Project } from '@/types';

export function TaskForm({
  defaultValues,
  projects,
  lockProject,
  onSubmit,
  isLoading,
  submitLabel = 'Save task',
}: {
  defaultValues?: Partial<TaskFormValues>;
  projects: Project[];
  lockProject?: boolean;
  onSubmit: (values: TaskFormValues) => void;
  isLoading?: boolean;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      status: 'todo',
      priority: 'medium',
      ...defaultValues,
    },
  });

  const selectedProjectId = watch('project');
  const selectedProject = projects.find((p) => p._id === selectedProjectId);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title" placeholder="Write the API integration tests" error={errors.title?.message} {...register('title')} />
      <TextArea
        label="Description"
        placeholder="Add more context for this task..."
        error={errors.description?.message}
        {...register('description')}
      />

      <Select label="Project" disabled={lockProject} error={errors.project?.message} {...register('project')}>
        <option value="">Select a project</option>
        {projects.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name}
          </option>
        ))}
      </Select>

      <Select label="Assignee" error={errors.assignee?.message} {...register('assignee')}>
        <option value="">Unassigned</option>
        {selectedProject?.members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-2 gap-4">
        <Select label="Status" error={errors.status?.message} {...register('status')}>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </Select>
        <Select label="Priority" error={errors.priority?.message} {...register('priority')}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
      </div>

      <Input label="Due date" type="date" error={errors.dueDate?.message} {...register('dueDate')} />

      <div className="flex justify-end gap-2 pt-1">
        <Button type="submit" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

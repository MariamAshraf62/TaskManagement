import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { projectSchema, ProjectFormValues } from '../schemas';

export function ProjectForm({
  defaultValues,
  onSubmit,
  isLoading,
  submitLabel = 'Save project',
}: {
  defaultValues?: Partial<ProjectFormValues>;
  onSubmit: (values: ProjectFormValues) => void;
  isLoading?: boolean;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Project name" placeholder="Website redesign" error={errors.name?.message} {...register('name')} />
      <TextArea
        label="Description"
        placeholder="What is this project about?"
        error={errors.description?.message}
        {...register('description')}
      />
      <div className="flex justify-end gap-2 pt-1">
        <Button type="submit" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

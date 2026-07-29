import { Modal } from '@/components/modals/Modal';
import { ProjectForm } from './ProjectForm';
import { useCreateProject, useUpdateProject } from '../hooks/useProjects';
import { Project } from '@/types';
import { ProjectFormValues } from '../schemas';

export function ProjectFormModal({
  isOpen,
  onClose,
  project,
}: {
  isOpen: boolean;
  onClose: () => void;
  project?: Project;
}) {
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject(project?._id || '');
  const isEdit = Boolean(project);
  const mutation = isEdit ? updateMutation : createMutation;

  const handleSubmit = (values: ProjectFormValues) => {
    mutation.mutate(values, {
      onSuccess: onClose,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit project' : 'New project'}
      description={isEdit ? 'Update the project details.' : 'Give your project a name to get started.'}
    >
      <ProjectForm
        defaultValues={project ? { name: project.name, description: project.description } : undefined}
        onSubmit={handleSubmit}
        isLoading={mutation.isPending}
        submitLabel={isEdit ? 'Save changes' : 'Create project'}
      />
    </Modal>
  );
}

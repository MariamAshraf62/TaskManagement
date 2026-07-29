import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Users, Pencil, ListChecks } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { DataTable } from '@/components/tables/DataTable';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useProject } from '@/features/projects/hooks/useProjects';
import { ProjectFormModal } from '@/features/projects/components/ProjectFormModal';
import { ProjectMembersModal } from '@/features/projects/components/ProjectMembersModal';
import { useTasks, useDeleteTask } from '@/features/tasks/hooks/useTasks';
import { TaskFormModal } from '@/features/tasks/components/TaskFormModal';
import { buildTaskColumns } from '@/features/tasks/components/taskColumns';
import { useAuth } from '@/store/AuthContext';
import { canModifyTask } from '@/utils/format';
import { Task } from '@/types';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: project, isLoading } = useProject(id);
  const { data: tasksData, isLoading: tasksLoading } = useTasks({ project: id, limit: 50 });
  const deleteMutation = useDeleteTask();

  const editModal = useDisclosure();
  const membersModal = useDisclosure();
  const createTaskModal = useDisclosure();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  if (isLoading || !project) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-24 w-full" />
        <TableSkeleton />
      </div>
    );
  }

  const columns = buildTaskColumns({ onEdit: setEditingTask, onDelete: setDeletingTask, currentUser: user });

  return (
    <div>
      <PageHeader
        title={project.name}
        breadcrumbs={[{ label: 'Projects', to: '/projects' }, { label: project.name }]}
        action={
          <div className="flex gap-2">
            {user?.role === 'admin' && (
              <Button variant="secondary" onClick={membersModal.open}>
                <Users className="h-4 w-4" />
                Members
              </Button>
            )}
            {(user?.role === 'admin' || project.owner.id === user?.id) && (
              <Button variant="secondary" onClick={editModal.open}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            )}
            <Button onClick={createTaskModal.open}>
              <Plus className="h-4 w-4" />
              New task
            </Button>
          </div>
        }
      />

      <Card className="mb-6 p-5">
        <p className="text-sm text-ink-dim dark:text-ink-dim-dark">
          {project.description || 'No description provided.'}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs font-medium text-ink-dim dark:text-ink-dim-dark">Team:</span>
          <div className="flex -space-x-2">
            {project.members.map((m) => (
              <Avatar key={m.id} name={m.name} size="sm" />
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {tasksLoading ? (
          <TableSkeleton />
        ) : !tasksData?.items.length ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks in this project yet"
            description="Create the first task to start tracking progress."
            action={<Button onClick={createTaskModal.open}>Create a task</Button>}
          />
        ) : (
          <DataTable
            columns={columns}
            data={tasksData.items}
            rowKey={(t) => t._id}
            onRowClick={(task) => canModifyTask(task, user) && setEditingTask(task)}
          />
        )}
      </Card>

      <ProjectFormModal isOpen={editModal.isOpen} onClose={editModal.close} project={project} />
      <ProjectMembersModal isOpen={membersModal.isOpen} onClose={membersModal.close} project={project} />
      <TaskFormModal
        isOpen={createTaskModal.isOpen}
        onClose={createTaskModal.close}
        defaultProjectId={project._id}
      />
      {editingTask && (
        <TaskFormModal
          isOpen={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          task={editingTask}
        />
      )}
      {deletingTask && (
        <ConfirmDialog
          isOpen={Boolean(deletingTask)}
          onClose={() => setDeletingTask(null)}
          onConfirm={() =>
            deleteMutation.mutate(deletingTask._id, { onSuccess: () => setDeletingTask(null) })
          }
          title="Delete task"
          description={`Delete "${deletingTask.title}"? This can't be undone.`}
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}

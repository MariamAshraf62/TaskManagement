import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Plus, Pencil, Trash2, Users } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { Pagination } from '@/components/tables/Pagination';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useTableQuery } from '@/hooks/useTableQuery';
import { useProjects, useDeleteProject } from '@/features/projects/hooks/useProjects';
import { ProjectFormModal } from '@/features/projects/components/ProjectFormModal';
import { useAuth } from '@/store/AuthContext';
import { Project } from '@/types';
import { formatDate } from '@/utils/format';

export function ProjectsListPage() {
  const { user } = useAuth();
  const { state, setPage, setSearch } = useTableQuery();
  const { data, isLoading } = useProjects({
    page: state.page,
    search: state.search,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  });
  const deleteMutation = useDeleteProject();

  const createModal = useDisclosure();
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  return (
    <div>
      <PageHeader
        title="Projects"
        breadcrumbs={[{ label: 'Projects' }]}
        action={
          <Button onClick={createModal.open}>
            <Plus className="h-4 w-4" />
            New project
          </Button>
        }
      />

      <div className="mb-4">
        <SearchInput value={state.search} onChange={setSearch} placeholder="Search projects..." />
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : !data?.items.length ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start organizing tasks with your team."
          action={<Button onClick={createModal.open}>Create a project</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((project) => (
              <div
                key={project._id}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-soft transition-shadow hover:shadow-card dark:border-border-dark dark:bg-surface-dark"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <Link
                      to={`/projects/${project._id}`}
                      className="font-semibold text-ink hover:text-accent-600 dark:text-ink-dark"
                    >
                      {project.name}
                    </Link>
                    <div className="hidden gap-1 group-hover:flex">
                      {(user?.role === 'admin' || project.owner.id === user?.id) && (
                        <button
                          onClick={() => setEditingProject(project)}
                          className="rounded-md p-1 text-ink-dim hover:bg-canvas dark:hover:bg-white/5"
                          aria-label="Edit project"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {(user?.role === 'admin' || project.owner.id === user?.id) && (
                        <button
                          onClick={() => setDeletingProject(project)}
                          className="rounded-md p-1 text-ink-dim hover:bg-danger-100 hover:text-danger-500"
                          aria-label="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-ink-dim dark:text-ink-dim-dark">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-ink-dim dark:text-ink-dim-dark">
                    <Users className="h-3.5 w-3.5" />
                    {project.members.length}
                  </div>
                  <div className="flex -space-x-2">
                    {project.members.slice(0, 3).map((m) => (
                      <Avatar key={m.id} name={m.name} size="sm" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 font-mono text-[11px] text-ink-dim/70 dark:text-ink-dim-dark/70">
                  Created {formatDate(project.createdAt)}
                </p>
              </div>
            ))}
          </div>

          {data.meta && (
            <div className="mt-4 rounded-xl border border-border dark:border-border-dark">
              <Pagination meta={data.meta} onPageChange={setPage} />
            </div>
          )}
        </>
      )}

      <ProjectFormModal isOpen={createModal.isOpen} onClose={createModal.close} />
      {editingProject && (
        <ProjectFormModal
          isOpen={Boolean(editingProject)}
          onClose={() => setEditingProject(null)}
          project={editingProject}
        />
      )}
      {deletingProject && (
        <ConfirmDialog
          isOpen={Boolean(deletingProject)}
          onClose={() => setDeletingProject(null)}
          onConfirm={() =>
            deleteMutation.mutate(deletingProject._id, {
              onSuccess: () => setDeletingProject(null),
            })
          }
          title="Delete project"
          description={`Delete "${deletingProject.name}"? All of its tasks will be removed too. This can't be undone.`}
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}

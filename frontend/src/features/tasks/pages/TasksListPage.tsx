import { useState, useMemo } from 'react';
import { ListChecks, Plus } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { DataTable } from '@/components/tables/DataTable';
import { Pagination } from '@/components/tables/Pagination';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useTableQuery } from '@/hooks/useTableQuery';
import { useTasks, useDeleteTask } from '@/features/tasks/hooks/useTasks';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { TaskFormModal } from '@/features/tasks/components/TaskFormModal';
import { TaskFilterBar } from '@/features/tasks/components/TaskFilterBar';
import { buildTaskColumns } from '@/features/tasks/components/taskColumns';
import { useAuth } from '@/store/AuthContext';
import { canModifyTask } from '@/utils/format';
import { Task, TaskPriority, TaskStatus, User } from '@/types';

export function TasksListPage() {
  const { user } = useAuth();
  const { state, setPage, setSearch, setSort, setFilter } = useTableQuery();
  const status = (state.status as TaskStatus) || '';
  const priority = (state.priority as TaskPriority) || '';
  const assignee = (state.assignee as string) || '';
  const overdue = Boolean(state.overdue);

  const { data, isLoading } = useTasks({
    page: state.page,
    search: state.search,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
    status: status || undefined,
    priority: priority || undefined,
    assignee: assignee || undefined,
    overdue: overdue || undefined,
  });
  const deleteMutation = useDeleteTask();

  // Build the assignee filter's option list from every member across the
  // projects this user can already see, instead of adding a separate
  // "list all users" endpoint — this naturally stays scoped to people
  // relevant to the tasks the user is allowed to view.
  const { data: projectsData } = useProjects({ page: 1, limit: 100 });
  const assigneeOptions = useMemo(() => {
    const map = new Map<string, User>();
    projectsData?.items.forEach((project) => {
      project.members.forEach((member) => map.set(member.id, member));
    });
    return Array.from(map.values());
  }, [projectsData]);

  const createModal = useDisclosure();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const columns = buildTaskColumns({
    onEdit: setEditingTask,
    onDelete: setDeletingTask,
    showProject: true,
    currentUser: user,
  });

  return (
    <div>
      <PageHeader
        title="Tasks"
        breadcrumbs={[{ label: 'Tasks' }]}
        action={
          <Button onClick={createModal.open}>
            <Plus className="h-4 w-4" />
            New task
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={state.search} onChange={setSearch} placeholder="Search tasks..." />
        <TaskFilterBar
          status={status}
          priority={priority}
          assignee={assignee}
          overdueOnly={overdue}
          assigneeOptions={assigneeOptions}
          onStatusChange={(v) => setFilter('status', v)}
          onPriorityChange={(v) => setFilter('priority', v)}
          onAssigneeChange={(v) => setFilter('assignee', v)}
          onOverdueToggle={() => setFilter('overdue', !overdue)}
        />
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton />
        ) : !data?.items.length ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks found"
            description="Try adjusting your filters, or create a new task to get started."
            action={<Button onClick={createModal.open}>Create a task</Button>}
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data.items}
              rowKey={(t) => t._id}
              sortBy={state.sortBy}
              sortOrder={state.sortOrder}
              onSort={setSort}
              onRowClick={(task) => canModifyTask(task, user) && setEditingTask(task)}
            />
            {data.meta && <Pagination meta={data.meta} onPageChange={setPage} />}
          </>
        )}
      </Card>

      <TaskFormModal isOpen={createModal.isOpen} onClose={createModal.close} />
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

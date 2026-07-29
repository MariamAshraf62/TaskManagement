import { Pencil, Trash2, Calendar } from 'lucide-react';
import { DataTable, Column } from '@/components/tables/DataTable';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { PriorityBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Task } from '@/types';
import { canModifyTask, formatDate, isOverdue, STATUS_LABELS } from '@/utils/format';
import { cn } from '@/utils/cn';

export function buildTaskColumns({
  onEdit,
  onDelete,
  showProject,
  currentUser,
}: {
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  showProject?: boolean;
  currentUser: { id: string; role: string } | null | undefined;
}): Column<Task>[] {
  const columns: Column<Task>[] = [
    {
      key: 'title',
      header: 'Task',
      sortable: true,
      render: (task) => (
        <div className="flex items-center gap-2.5">
          <StatusIcon status={task.status} />
          <div>
            <p className="font-medium text-ink dark:text-ink-dark">{task.title}</p>
            <p className="text-xs text-ink-dim dark:text-ink-dim-dark">
              {STATUS_LABELS[task.status]}
            </p>
          </div>
        </div>
      ),
    },
  ];

  if (showProject) {
    columns.push({
      key: 'project',
      header: 'Project',
      render: (task) => (
        <span className="font-mono text-xs text-ink-dim dark:text-ink-dim-dark">
          {typeof task.project === 'string' ? task.project : task.project.name}
        </span>
      ),
    });
  }

  columns.push(
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (task) => <PriorityBadge priority={task.priority} />,
    },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (task) =>
        task.assignee ? (
          <div className="flex items-center gap-2">
            <Avatar name={task.assignee.name} size="sm" />
            <span className="text-sm text-ink dark:text-ink-dark">{task.assignee.name}</span>
          </div>
        ) : (
          <span className="text-sm text-ink-dim dark:text-ink-dim-dark">Unassigned</span>
        ),
    },
    {
      key: 'dueDate',
      header: 'Due date',
      sortable: true,
      render: (task) => (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 font-mono text-xs',
            isOverdue(task.dueDate, task.status)
              ? 'font-medium text-danger-500'
              : 'text-ink-dim dark:text-ink-dim-dark'
          )}
        >
          <Calendar className="h-3 w-3" />
          {formatDate(task.dueDate)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'w-20 text-right',
      render: (task) =>
        canModifyTask(task, currentUser) ? (
          <div className="flex justify-end gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="rounded-md p-1.5 text-ink-dim hover:bg-canvas dark:hover:bg-white/5"
              aria-label="Edit task"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task);
              }}
              className="rounded-md p-1.5 text-ink-dim hover:bg-danger-100 hover:text-danger-500"
              aria-label="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null,
    }
  );

  return columns;
}

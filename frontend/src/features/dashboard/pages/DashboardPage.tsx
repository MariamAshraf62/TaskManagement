import { Link } from 'react-router-dom';
import { FolderKanban, ListChecks, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card } from '@/components/ui/Card';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { PriorityBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardGridSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { useDashboardStats } from '@/features/tasks/hooks/useTasks';
import { StatCard } from '../components/StatCard';
import { useAuth } from '@/store/AuthContext';
import { formatDate } from '@/utils/format';

export function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboardStats();

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name.split(' ')[0]}`}
        breadcrumbs={[{ label: 'Dashboard' }]}
      />

      {isLoading || !data ? (
        <CardGridSkeleton count={5} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard icon={FolderKanban} label="Total Projects" value={data.totalProjects} tone="accent" />
          <StatCard icon={ListChecks} label="Total Tasks" value={data.totalTasks} tone="neutral" />
          <StatCard icon={CheckCircle2} label="Completed" value={data.completedTasks} tone="success" />
          <StatCard icon={Clock} label="Pending" value={data.pendingTasks} tone="warning" />
          <StatCard icon={AlertTriangle} label="Overdue" value={data.overdueTasks} tone="danger" />
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-dim dark:text-ink-dim-dark">
          Recent tasks
        </h2>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !data?.recentTasks.length ? (
            <EmptyState
              icon={ListChecks}
              title="No tasks yet"
              description="Tasks you create will show up here as recent activity."
            />
          ) : (
            <ul className="divide-y divide-border dark:divide-border-dark">
              {data.recentTasks.map((task) => (
                <li key={task._id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <StatusIcon status={task.status} />
                    <div>
                      <p className="text-sm font-medium text-ink dark:text-ink-dark">{task.title}</p>
                      <p className="font-mono text-xs text-ink-dim dark:text-ink-dim-dark">
                        {typeof task.project === 'string' ? task.project : task.project.name} · Due{' '}
                        {formatDate(task.dueDate)}
                      </p>
                    </div>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/projects"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-surface dark:border-border-dark dark:text-ink-dark dark:hover:bg-surface-dark"
        >
          View all projects
        </Link>
        <Link
          to="/tasks"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-surface dark:border-border-dark dark:text-ink-dark dark:hover:bg-surface-dark"
        >
          View all tasks
        </Link>
      </div>
    </div>
  );
}

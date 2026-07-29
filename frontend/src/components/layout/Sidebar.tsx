import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, ListChecks, Layers } from 'lucide-react';
import { cn } from '@/utils/cn';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
];

export function Sidebar({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <aside
      className={cn(
        'w-60 flex-shrink-0 flex-col border-r border-border bg-surface px-3 py-4 dark:border-border-dark dark:bg-surface-dark',
        className
      )}
    >
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-500">
          <Layers className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-ink dark:text-ink-dark">
          Flowboard
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-300'
                  : 'text-ink-dim hover:bg-canvas hover:text-ink dark:text-ink-dim-dark dark:hover:bg-white/5 dark:hover:text-ink-dark'
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

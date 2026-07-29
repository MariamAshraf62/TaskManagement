import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center dark:border-border-dark">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-50 dark:bg-white/5">
        <Icon className="h-6 w-6 text-accent-500" />
      </div>
      <div className="space-y-1">
        <p className="font-medium text-ink dark:text-ink-dark">{title}</p>
        <p className="max-w-sm text-sm text-ink-dim dark:text-ink-dim-dark">{description}</p>
      </div>
      {action}
    </div>
  );
}

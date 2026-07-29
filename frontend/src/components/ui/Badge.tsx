import { ReactNode } from 'react';
import { ArrowUp, ArrowRight, ArrowDown } from 'lucide-react';
import { TaskPriority } from '@/types';
import { PRIORITY_LABELS } from '@/utils/format';
import { cn } from '@/utils/cn';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'accent';
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-canvas text-ink-dim dark:bg-white/5 dark:text-ink-dim-dark',
    success: 'bg-success-100 text-success-700',
    warning: 'bg-warning-100 text-warning-700',
    danger: 'bg-danger-100 text-danger-700',
    accent: 'bg-accent-100 text-accent-700',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium',
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

const priorityConfig: Record<TaskPriority, { icon: typeof ArrowUp; tone: 'danger' | 'warning' | 'neutral' }> = {
  high: { icon: ArrowUp, tone: 'danger' },
  medium: { icon: ArrowRight, tone: 'warning' },
  low: { icon: ArrowDown, tone: 'neutral' },
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { icon: Icon, tone } = priorityConfig[priority];
  return (
    <Badge tone={tone}>
      <Icon className="h-3 w-3" />
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}

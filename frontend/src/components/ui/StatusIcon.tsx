import { TaskStatus } from '@/types';
import { cn } from '@/utils/cn';

/**
 * The one signature visual motif of the app: every task's status is
 * represented as the same small circular glyph everywhere it appears
 * (table rows, dashboard, kanban-style filters) instead of a text badge —
 * an empty ring for To Do, a half-filled ring for In Progress, and a
 * solid filled circle with a check for Done. This mirrors how Linear/Jira
 * encode status as shape+fill rather than color+text alone, so it reads
 * correctly even for colorblind users.
 */
export function StatusIcon({ status, className }: { status: TaskStatus; className?: string }) {
  const size = 16;
  const stroke = 1.75;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  if (status === 'done') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={cn('text-success-500', className)}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="currentColor" />
        <path
          d="M5 8.5L7 10.5L11 6"
          stroke="white"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }

  const progress = status === 'in_progress' ? 0.5 : 0;
  const color = status === 'in_progress' ? 'text-warning-500' : 'text-ink-dim dark:text-ink-dim-dark';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={cn(color, className)}>
      <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeOpacity={0.3} strokeWidth={stroke} fill="none" />
      {progress > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
    </svg>
  );
}

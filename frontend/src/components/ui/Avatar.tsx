import { initials } from '@/utils/format';
import { cn } from '@/utils/cn';

const palette = [
  'bg-accent-100 text-accent-700',
  'bg-success-100 text-success-700',
  'bg-warning-100 text-warning-700',
  'bg-danger-100 text-danger-700',
];

function colorFor(name: string) {
  const index = name.charCodeAt(0) % palette.length;
  return palette[index];
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const dims = size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs';
  return (
    <div
      className={cn(
        'flex flex-shrink-0 items-center justify-center rounded-full font-semibold',
        dims,
        colorFor(name)
      )}
      title={name}
    >
      {initials(name)}
    </div>
  );
}

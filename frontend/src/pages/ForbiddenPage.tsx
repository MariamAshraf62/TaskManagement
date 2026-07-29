import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function ForbiddenPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 text-center dark:bg-canvas-dark">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-warning-100">
        <ShieldAlert className="h-7 w-7 text-warning-500" />
      </div>
      <div className="space-y-1">
        <p className="font-mono text-sm text-ink-dim dark:text-ink-dim-dark">403</p>
        <h1 className="text-lg font-semibold text-ink dark:text-ink-dark">Access restricted</h1>
        <p className="text-sm text-ink-dim dark:text-ink-dim-dark">
          You don't have permission to view this page.
        </p>
      </div>
      <Link to="/dashboard">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}

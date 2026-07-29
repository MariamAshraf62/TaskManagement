import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 text-center dark:bg-canvas-dark">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-50 dark:bg-white/5">
        <Compass className="h-7 w-7 text-accent-500" />
      </div>
      <div className="space-y-1">
        <p className="font-mono text-sm text-ink-dim dark:text-ink-dim-dark">404</p>
        <h1 className="text-lg font-semibold text-ink dark:text-ink-dark">Page not found</h1>
        <p className="text-sm text-ink-dim dark:text-ink-dim-dark">
          The page you're looking for doesn't exist or was moved.
        </p>
      </div>
      <Link to="/dashboard">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}

import { Outlet } from 'react-router-dom';
import { Layers } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-canvas dark:bg-canvas-dark">
      <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500">
              <Layers className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-base font-semibold tracking-tight text-ink dark:text-ink-dark">
              Flowboard
            </span>
          </div>
          <Outlet />
        </div>
      </div>

      <div className="relative hidden flex-1 items-center justify-center overflow-hidden bg-ink lg:flex">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative max-w-md space-y-4 px-10 text-white">
          <p className="font-mono text-xs uppercase tracking-widest text-accent-300">
            Projects · Tasks · Teams
          </p>
          <h2 className="text-3xl font-semibold leading-tight">
            Plan the work. Track the progress. Ship on time.
          </h2>
          <p className="text-sm text-white/60">
            Flowboard keeps every project, task, and deadline in one clear view for your whole team.
          </p>
        </div>
      </div>
    </div>
  );
}

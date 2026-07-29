import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 text-center dark:bg-canvas-dark">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-100">
            <AlertTriangle className="h-7 w-7 text-danger-500" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-ink dark:text-ink-dark">
              Something broke on our end
            </h1>
            <p className="text-sm text-ink-dim dark:text-ink-dim-dark">
              Reload the page. If this keeps happening, let us know what you were doing.
            </p>
          </div>
          <Button onClick={() => window.location.reload()}>Reload page</Button>
        </div>
      );
    }
    return this.props.children;
  }
}

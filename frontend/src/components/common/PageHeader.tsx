import { ReactNode } from 'react';
import { Breadcrumbs, Crumb } from './Breadcrumbs';

export function PageHeader({
  title,
  breadcrumbs,
  action,
}: {
  title: string;
  breadcrumbs?: Crumb[];
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <h1 className="text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">
          {title}
        </h1>
      </div>
      {action}
    </div>
  );
}

import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-ink-dim dark:text-ink-dim-dark" />}
          {item.to ? (
            <Link
              to={item.to}
              className="text-ink-dim hover:text-ink dark:text-ink-dim-dark dark:hover:text-ink-dark"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-ink dark:text-ink-dark">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

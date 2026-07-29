import { useState } from 'react';

export interface TableQueryState {
  page: number;
  search: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  [key: string]: unknown;
}

export function useTableQuery(defaults: Partial<TableQueryState> = {}) {
  const [state, setState] = useState<TableQueryState>({
    page: 1,
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    ...defaults,
  });

  const setPage = (page: number) => setState((s) => ({ ...s, page }));
  const setSearch = (search: string) => setState((s) => ({ ...s, search, page: 1 }));
  const setSort = (sortBy: string) =>
    setState((s) => ({
      ...s,
      sortBy,
      sortOrder: s.sortBy === sortBy && s.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  const setFilter = (key: string, value: unknown) =>
    setState((s) => ({ ...s, [key]: value, page: 1 }));

  return { state, setPage, setSearch, setSort, setFilter };
}

'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { parseProductFilters, parseViewMode } from '../lib/filterParams';
import type { ListViewMode, ProductFilters } from '../types';

export function useProductFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters: ProductFilters = useMemo(
    () => parseProductFilters(searchParams),
    [searchParams],
  );

  const viewMode: ListViewMode = parseViewMode(searchParams.get('view'));

  const applyParams = useCallback(
    (next: URLSearchParams) => {
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [router, pathname],
  );

  const setViewMode = useCallback(
    (mode: ListViewMode) => {
      const next = new URLSearchParams(searchParams.toString());
      if (mode === 'scroll') {
        next.set('view', 'scroll');
        next.delete('page');
      } else {
        next.delete('view');
      }
      applyParams(next);
    },
    [searchParams, applyParams],
  );

  const updateFilters = useCallback(
    (patch: Partial<ProductFilters>) => {
      const next = new URLSearchParams(searchParams.toString());

      if ('search' in patch) {
        const value = patch.search?.trim() ?? '';
        if (value) next.set('search', value);
        else next.delete('search');
      }

      if ('status' in patch) {
        if (patch.status) next.set('status', patch.status);
        else next.delete('status');
      }

      if ('category' in patch) {
        if (patch.category) next.set('category', patch.category);
        else next.delete('category');
      }

      if ('page' in patch) {
        const page = patch.page ?? 1;
        if (page > 1) next.set('page', String(page));
        else next.delete('page');
      }

      applyParams(next);
    },
    [searchParams, applyParams],
  );

  const resetFilters = useCallback(() => {
    const next = new URLSearchParams();
    if (searchParams.get('view') === 'scroll') next.set('view', 'scroll');
    applyParams(next);
  }, [searchParams, applyParams]);

  return { filters, updateFilters, resetFilters, viewMode, setViewMode };
}

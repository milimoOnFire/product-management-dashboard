import type { QueryClient } from '@tanstack/react-query';
import { queryProducts } from '@/server/productStore';
import type { ListViewMode, ProductFilters } from '../types';
import { productKeys } from './queryKeys';

export async function prefetchProducts(
  queryClient: QueryClient,
  filters: ProductFilters,
  viewMode: ListViewMode,
): Promise<void> {
  if (viewMode === 'scroll') {
    const listFilters = {
      search: filters.search,
      status: filters.status,
      category: filters.category,
      pageSize: filters.pageSize,
    };
    await queryClient.prefetchInfiniteQuery({
      queryKey: productKeys.infiniteList(listFilters),
      queryFn: async () => queryProducts({ ...listFilters, page: 1 }),
      initialPageParam: 1,
    });
  } else {
    await queryClient.prefetchQuery({
      queryKey: productKeys.list(filters),
      queryFn: async () => queryProducts(filters),
    });
  }
}

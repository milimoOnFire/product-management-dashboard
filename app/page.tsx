import { Suspense } from 'react';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ProductsDashboard } from '@/features/products/components/ProductsDashboard';
import {
  fromSearchParamsObject,
  parseProductFilters,
  parseViewMode,
} from '@/features/products/lib/filterParams';
import { productKeys } from '@/features/products/lib/queryKeys';
import { makeQueryClient } from '@/lib/queryClient';
import { queryProducts } from '@/server/productStore';

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: PageProps) {
  const params = fromSearchParamsObject(await searchParams);
  const filters = parseProductFilters(params);
  const viewMode = parseViewMode(params.get('view'));

  const queryClient = makeQueryClient();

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

  return (
    <ErrorBoundary>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-6 pt-8">
              <TableSkeleton />
            </div>
          }
        >
          <ProductsDashboard />
        </Suspense>
      </HydrationBoundary>
    </ErrorBoundary>
  );
}

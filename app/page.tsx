import { Suspense } from 'react';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ProductsDashboard } from '@/features/products/components/ProductsDashboard';
import {
  fromSearchParamsObject,
  parseProductFilters,
  parseViewMode,
} from '@/features/products/lib/filterParams';
import { prefetchProducts } from '@/features/products/lib/prefetchProducts';
import { makeQueryClient } from '@/lib/queryClient';

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: PageProps) {
  const params = fromSearchParamsObject(await searchParams);
  const filters = parseProductFilters(params);
  const viewMode = parseViewMode(params.get('view'));

  const queryClient = makeQueryClient();
  await prefetchProducts(queryClient, filters, viewMode);

  return (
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
  );
}

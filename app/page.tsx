import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ProductsDashboard } from '@/features/products/components/ProductsDashboard';

export default function HomePage() {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-6 pt-8">
            <TableSkeleton />
          </div>
        }
      >
        <ProductsDashboard />
      </Suspense>
    </ErrorBoundary>
  );
}

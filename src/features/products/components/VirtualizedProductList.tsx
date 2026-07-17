'use client';

import { memo, useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import {
  useInfiniteProductsQuery,
  type ProductListFilters,
} from '../hooks/useProducts';
import type { Product } from '../types';

const ROW_HEIGHT = 64;
const OVERSCAN = 8;

const GRID_CLASS =
  'grid grid-cols-[110px_minmax(200px,1fr)_110px_90px_90px_70px_150px] items-center gap-3 px-4';

interface VirtualizedProductListProps {
  filters: ProductListFilters;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  deletingId?: string | null;
  updatingId?: string | null;
}

const ProductRowCells = memo(function ProductRowCells({
  product,
  onEdit,
  onDelete,
  isDeleting,
}: {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  isDeleting: boolean;
}) {
  return (
    <div className={`${GRID_CLASS} h-full text-sm`}>
      <span>
        <code className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[0.8rem] text-slate-700">
          {product.sku}
        </code>
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold text-slate-900">
          {product.name}
        </span>
        <span className="block truncate text-[0.8rem] text-slate-500">
          {product.description}
        </span>
      </span>
      <span>{product.category}</span>
      <span>
        <StatusBadge status={product.status} />
      </span>
      <span>${product.price.toFixed(2)}</span>
      <span>{product.stock}</span>
      <span className="flex justify-end gap-1 whitespace-nowrap">
        <Button variant="ghost" size="sm" onClick={() => onEdit(product)}>
          Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(product)}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </span>
    </div>
  );
});

export function VirtualizedProductList({
  filters,
  onEdit,
  onDelete,
  deletingId,
  updatingId,
}: VirtualizedProductListProps) {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteProductsQuery(filters);

  const scrollRef = useRef<HTMLDivElement>(null);

  const items = data?.pages.flatMap((page) => page.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const rowCount = hasNextPage ? items.length + 1 : items.length;

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN,
  });

  const virtualRows = virtualizer.getVirtualItems();

  const lastVisibleIndex = virtualRows[virtualRows.length - 1]?.index ?? -1;
  useEffect(() => {
    if (
      lastVisibleIndex >= items.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    lastVisibleIndex,
    items.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  if (isLoading) {
    return <LoadingSpinner label="Loading products..." size="lg" />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message={
          error instanceof Error ? error.message : 'Failed to load products'
        }
        onRetry={() => refetch()}
      />
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 px-4 py-12 text-center text-slate-500">
        <p className="m-0">No products match your filters.</p>
        <p className="m-0 mt-2 text-sm">
          Try adjusting search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div
        aria-hidden="true"
        className={`${GRID_CLASS} h-11 border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500`}
      >
        <span>SKU</span>
        <span>Name</span>
        <span>Category</span>
        <span>Status</span>
        <span>Price</span>
        <span>Stock</span>
        <span />
      </div>

      <div ref={scrollRef} className="h-[560px] overflow-y-auto" role="list">
        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualRows.map((virtualRow) => {
            const isLoaderRow = virtualRow.index >= items.length;
            const product = items[virtualRow.index];

            return (
              <div
                key={isLoaderRow ? 'loader' : product.id}
                role="listitem"
                className={`absolute left-0 top-0 w-full border-b border-slate-200 ${
                  !isLoaderRow && updatingId === product.id
                    ? 'bg-primary-light'
                    : 'hover:bg-slate-100'
                }`}
                style={{
                  height: virtualRow.size,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {isLoaderRow ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    Loading more products...
                  </div>
                ) : (
                  <ProductRowCells
                    product={product}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isDeleting={deletingId === product.id}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[0.8rem] text-slate-500">
        Loaded {items.length} of {total} products
        {hasNextPage ? ' — scroll to load more' : ''}
      </div>
    </div>
  );
}

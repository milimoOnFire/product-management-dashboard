'use client';

import { useCallback, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Pagination } from '@/components/ui/Pagination';
import { useProductFilters } from '../hooks/useProductFilters';
import {
  useDeleteProductMutation,
  useProductsQuery,
} from '../hooks/useProducts';
import type { Product } from '../types';
import { ProductFilters } from './ProductFilters';
import { ProductTable } from './ProductTable';

export function ProductsDashboard() {
  const { filters, updateFilters, resetFilters } = useProductFilters();

  const { data, isLoading, isFetching, isError, error, refetch } =
    useProductsQuery(filters);

  const deleteMutation = useDeleteProductMutation();

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const openEdit = useCallback(
    (_product: Product) => {
      showToast('Edit form coming next');
    },
    [showToast],
  );

  const handleDelete = useCallback(
    async (product: Product) => {
      const confirmed = window.confirm(
        `Delete "${product.name}" (${product.sku})? This cannot be undone.`,
      );
      if (!confirmed) return;
      try {
        await deleteMutation.mutateAsync(product.id);
        showToast(`"${product.name}" deleted`);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Failed to delete product',
        );
      }
    },
    [deleteMutation, showToast],
  );

  const deletingId = deleteMutation.isPending ? deleteMutation.variables : null;

  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-[1.75rem] font-extrabold tracking-tight text-slate-900">
            Product Management
          </h1>
          <p className="mt-1.5 text-[0.95rem] text-slate-500">
            Browse, search, and filter the catalog
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => showToast('Create form coming next')}
        >
          + Add product
        </Button>
      </header>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <ProductFilters
          search={filters.search}
          status={filters.status}
          category={filters.category}
          onSearchChange={(search) => updateFilters({ search, page: 1 })}
          onStatusChange={(status) => updateFilters({ status, page: 1 })}
          onCategoryChange={(category) => updateFilters({ category, page: 1 })}
          onReset={resetFilters}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {isError ? (
          <ErrorMessage
            message={
              error instanceof Error ? error.message : 'Failed to load products'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <>
            <ProductTable
              products={data?.items ?? []}
              isLoading={isLoading}
              isFetching={isFetching}
              onEdit={openEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
            {data && data.total > 0 && (
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                pageSize={data.pageSize}
                isLoading={isFetching}
                itemLabel="products"
                onPageChange={(page) => updateFilters({ page })}
              />
            )}
          </>
        )}
      </section>

      {toast && (
        <div
          className="fixed bottom-6 right-6 z-[1100] animate-slide-up rounded-lg bg-slate-900 px-5 py-3.5 text-sm text-white shadow-xl"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

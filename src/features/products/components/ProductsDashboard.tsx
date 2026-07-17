'use client';

import { useCallback, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { useProductFilters } from '../hooks/useProductFilters';
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useProductsQuery,
  useUpdateProductMutation,
} from '../hooks/useProducts';
import type { Product, ProductInput } from '../types';
import { ProductFilters } from './ProductFilters';
import { ProductForm } from './ProductForm';
import { ProductTable } from './ProductTable';
import { VirtualizedProductList } from './VirtualizedProductList';

type ModalMode = 'create' | 'edit' | null;

export function ProductsDashboard() {
  const { filters, updateFilters, resetFilters, viewMode, setViewMode } =
    useProductFilters();

  const isScrollMode = viewMode === 'scroll';

  const { data, isLoading, isFetching, isError, error, refetch } =
    useProductsQuery(filters, { enabled: !isScrollMode });

  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const deleteMutation = useDeleteProductMutation();

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const openCreate = useCallback(() => {
    setFormError(null);
    setEditingProduct(null);
    setModalMode('create');
  }, []);

  const openEdit = useCallback((product: Product) => {
    setFormError(null);
    setEditingProduct(product);
    setModalMode('edit');
  }, []);

  const requestDelete = useCallback((product: Product) => {
    setDeletingProduct(product);
  }, []);

  const closeModal = useCallback(() => {
    setModalMode(null);
    setEditingProduct(null);
    setFormError(null);
  }, []);

  const handleFormSubmit = async (input: ProductInput) => {
    setFormError(null);
    try {
      if (modalMode === 'edit' && editingProduct) {
        await updateMutation.mutateAsync({ id: editingProduct.id, input });
        showToast(`"${input.name}" updated successfully`);
      } else {
        await createMutation.mutateAsync(input);
        showToast(`"${input.name}" created successfully`);
        updateFilters({ page: 1 });
      }
      closeModal();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save product',
      );
    }
  };

  const confirmDelete = async () => {
    if (!deletingProduct) return;
    const product = deletingProduct;
    setDeletingProduct(null);
    try {
      await deleteMutation.mutateAsync(product.id);
      showToast(`"${product.name}" deleted`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete product',
      );
    }
  };

  const deletingId = deleteMutation.isPending ? deleteMutation.variables : null;
  const updatingId = updateMutation.isPending
    ? (updateMutation.variables?.id ?? null)
    : null;

  const listFilters = {
    search: filters.search,
    status: filters.status,
    category: filters.category,
    pageSize: filters.pageSize,
  };

  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-[1.75rem] font-extrabold tracking-tight text-slate-900">
            Product Management
          </h1>
          <p className="mt-1.5 text-[0.95rem] text-slate-500">
            Manage your catalog with search, filters, and real-time updates
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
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
        <div
          className="mb-4 flex gap-1.5"
          role="group"
          aria-label="List view mode"
        >
          <Button
            size="sm"
            variant={!isScrollMode ? 'primary' : 'ghost'}
            aria-pressed={!isScrollMode}
            onClick={() => setViewMode('table')}
          >
            Pagination
          </Button>
          <Button
            size="sm"
            variant={isScrollMode ? 'primary' : 'ghost'}
            aria-pressed={isScrollMode}
            onClick={() => setViewMode('scroll')}
          >
            Infinite scroll
          </Button>
        </div>

        {isScrollMode ? (
          <VirtualizedProductList
            filters={listFilters}
            onEdit={openEdit}
            onDelete={requestDelete}
            deletingId={deletingId}
            updatingId={updatingId}
          />
        ) : isError ? (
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
              onDelete={requestDelete}
              deletingId={deletingId}
              updatingId={updatingId}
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

      {modalMode && (
        <Modal
          title={modalMode === 'edit' ? 'Edit product' : 'Add product'}
          onClose={closeModal}
        >
          <ProductForm
            product={editingProduct ?? undefined}
            onSubmit={handleFormSubmit}
            onCancel={closeModal}
            serverError={formError}
          />
        </Modal>
      )}

      {deletingProduct && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete "${deletingProduct.name}" (${deletingProduct.sku})? This cannot be undone.`}
          isPending={deleteMutation.isPending}
          onConfirm={confirmDelete}
          onCancel={() => setDeletingProduct(null)}
        />
      )}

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

'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../api/productsClient';
import { productKeys } from '../lib/queryKeys';
import type { Product, ProductFilters, ProductInput } from '../types';

export { productKeys };

export function useProductsQuery(
  filters: ProductFilters,
  options: { enabled?: boolean } = {},
) {
  const queryClient = useQueryClient();
  const enabled = options.enabled ?? true;

  const query = useQuery({
    queryKey: productKeys.list(filters),
    queryFn: ({ signal }) => fetchProducts(filters, signal),
    placeholderData: (previous) => previous,
    enabled,
  });

  const { data, isPlaceholderData } = query;
  useEffect(() => {
    if (!enabled || !data || isPlaceholderData) return;
    if (data.page >= data.totalPages) return;

    const nextFilters = { ...filters, page: data.page + 1 };
    queryClient.prefetchQuery({
      queryKey: productKeys.list(nextFilters),
      queryFn: ({ signal }) => fetchProducts(nextFilters, signal),
    });
  }, [enabled, data, isPlaceholderData, filters, queryClient]);

  return query;
}

/** First pass: invalidate list caches after mutations (refined later). */
export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) => createProduct(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProductInput }) =>
      updateProduct(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export async function validateSkuUnique(
  sku: string,
  excludeId?: string,
): Promise<string | true> {
  const trimmed = sku.trim();
  if (!trimmed) return 'SKU is required';
  const { checkSkuUnique } = await import('../api/productsClient');
  const isUnique = await checkSkuUnique(trimmed, excludeId);
  return isUnique ? true : 'This SKU is already in use';
}

export type { Product };

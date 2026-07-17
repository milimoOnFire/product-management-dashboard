'use client';

import { useEffect } from 'react';
import {
  useInfiniteQuery,
  useIsFetching,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import {
  checkSkuUnique,
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../api/productsClient';
import { productKeys, type ProductListFilters } from '../lib/queryKeys';
import type {
  PaginatedProducts,
  Product,
  ProductFilters,
  ProductInput,
} from '../types';

export { productKeys, type ProductListFilters };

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

export function useInfiniteProductsQuery(
  filters: ProductListFilters,
  options: { enabled?: boolean } = {},
) {
  return useInfiniteQuery({
    queryKey: productKeys.infiniteList(filters),
    queryFn: ({ pageParam, signal }) =>
      fetchProducts({ ...filters, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: options.enabled ?? true,
  });
}

function patchAllProductLists(
  queryClient: QueryClient,
  patchPage: (page: PaginatedProducts) => PaginatedProducts,
) {
  queryClient.setQueriesData<PaginatedProducts>(
    { queryKey: productKeys.lists() },
    (old) => (old ? patchPage(old) : old),
  );
  queryClient.setQueriesData<InfiniteData<PaginatedProducts>>(
    { queryKey: productKeys.infiniteLists() },
    (old) =>
      old ? { ...old, pages: old.pages.map((page) => patchPage(page)) } : old,
  );
}

type ListSnapshots = Array<[QueryKey, unknown]>;

async function snapshotProductLists(
  queryClient: QueryClient,
): Promise<ListSnapshots> {
  await queryClient.cancelQueries({ queryKey: productKeys.all });
  return queryClient.getQueriesData({ queryKey: productKeys.all });
}

function restoreProductLists(
  queryClient: QueryClient,
  snapshots: ListSnapshots | undefined,
) {
  snapshots?.forEach(([key, data]) => {
    queryClient.setQueryData(key, data);
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProductInput) => createProduct(input),
    onSuccess: (created) => {
      queryClient.setQueriesData<PaginatedProducts>(
        { queryKey: productKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: [created, ...old.items].slice(0, old.pageSize),
            total: old.total + 1,
            totalPages: Math.max(1, Math.ceil((old.total + 1) / old.pageSize)),
          };
        },
      );
      queryClient.setQueriesData<InfiniteData<PaginatedProducts>>(
        { queryKey: productKeys.infiniteLists() },
        (old) => {
          if (!old || old.pages.length === 0) return old;
          const [first, ...rest] = old.pages;
          return {
            ...old,
            pages: [
              {
                ...first,
                items: [created, ...first.items],
                total: first.total + 1,
              },
              ...rest.map((page) => ({ ...page, total: page.total + 1 })),
            ],
          };
        },
      );
    },
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProductInput }) =>
      updateProduct(id, input),
    onMutate: async ({ id, input }) => {
      const snapshots = await snapshotProductLists(queryClient);

      patchAllProductLists(queryClient, (old) => ({
        ...old,
        items: old.items.map((item) =>
          item.id === id
            ? { ...item, ...input, updatedAt: new Date().toISOString() }
            : item,
        ),
      }));

      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      restoreProductLists(queryClient, context?.snapshots);
    },
    onSuccess: (updated) => {
      patchAllProductLists(queryClient, (old) => ({
        ...old,
        items: old.items.map((item) =>
          item.id === updated.id ? updated : item,
        ),
      }));
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onMutate: async (id) => {
      const snapshots = await snapshotProductLists(queryClient);

      patchAllProductLists(queryClient, (old) => {
        const items = old.items.filter((item) => item.id !== id);
        const total = Math.max(0, old.total - 1);
        return {
          ...old,
          items,
          total,
          totalPages: Math.max(1, Math.ceil(total / old.pageSize)),
        };
      });

      return { snapshots };
    },
    onError: (_error, _id, context) => {
      restoreProductLists(queryClient, context?.snapshots);
    },
    onSuccess: (_data, id) => {
      patchAllProductLists(queryClient, (old) => ({
        ...old,
        items: old.items.filter((item) => item.id !== id),
      }));
    },
  });
}

export function useSkuValidation() {
  const queryClient = useQueryClient();
  const isCheckingSku =
    useIsFetching({ queryKey: [...productKeys.all, 'sku-unique'] }) > 0;

  async function validateSku(
    sku: string,
    excludeId?: string,
  ): Promise<string | true> {
    const trimmed = sku.trim();
    if (!trimmed) return 'SKU is required';

    const unique = await queryClient.fetchQuery({
      queryKey: productKeys.skuUnique(trimmed, excludeId),
      queryFn: () => checkSkuUnique(trimmed, excludeId),
      staleTime: 30_000,
    });

    return unique ? true : 'This SKU is already in use';
  }

  return { validateSku, isCheckingSku };
}

export type { Product };

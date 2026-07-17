import type { ProductFilters } from '../types';

export type ProductListFilters = Omit<ProductFilters, 'page'>;

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: ProductFilters) => [...productKeys.lists(), filters] as const,
  infiniteLists: () => [...productKeys.all, 'infinite'] as const,
  infiniteList: (filters: ProductListFilters) =>
    [...productKeys.infiniteLists(), filters] as const,
  skuUnique: (sku: string, excludeId?: string) =>
    [...productKeys.all, 'sku-unique', sku, excludeId ?? null] as const,
};

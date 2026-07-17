import { apiFetch } from '@/lib/apiFetch';
import type {
  PaginatedProducts,
  Product,
  ProductFilters,
  ProductInput,
} from '../types';

export { ApiError } from '@/lib/apiFetch';

function buildListQuery(filters: Partial<ProductFilters>): string {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.status) params.set('status', filters.status);
  if (filters.category) params.set('category', filters.category);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export async function fetchProducts(
  filters: Partial<ProductFilters>,
  signal?: AbortSignal,
): Promise<PaginatedProducts> {
  return apiFetch<PaginatedProducts>(
    `/api/products${buildListQuery(filters)}`,
    { signal },
  );
}

export async function createProduct(input: ProductInput): Promise<Product> {
  return apiFetch<Product>('/api/products', {
    method: 'POST',
    body: input,
  });
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<Product> {
  return apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/products/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export async function checkSkuUnique(
  sku: string,
  excludeId?: string,
): Promise<boolean> {
  const params = new URLSearchParams({ sku });
  if (excludeId) params.set('excludeId', excludeId);
  const data = await apiFetch<{ unique: boolean }>(
    `/api/products/check-sku?${params}`,
  );
  return data.unique;
}

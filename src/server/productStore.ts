import type {
  PaginatedProducts,
  Product,
  ProductFilters,
  ProductInput,
} from '@/features/products/types';
import { DEFAULT_PAGE_SIZE } from '@/features/products/types';
import { generateMockProducts } from './mockData';

const SEED_COUNT = 10_000;

const globalStore = globalThis as unknown as {
  __productStore?: { products: Product[] };
};

function getStore(): { products: Product[] } {
  if (!globalStore.__productStore) {
    globalStore.__productStore = { products: generateMockProducts(SEED_COUNT) };
  }
  return globalStore.__productStore;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function simulateNetwork(baseMs: number, failureRate = 0): Promise<void> {
  await delay(baseMs + Math.random() * 300);
  if (failureRate > 0 && Math.random() < failureRate) {
    throw new Error('Server error: the operation failed. Please try again.');
  }
}

function matchesSearch(product: Product, search: string): boolean {
  if (!search.trim()) return true;
  const q = search.trim().toLowerCase();
  return (
    product.name.toLowerCase().includes(q) ||
    product.sku.toLowerCase().includes(q) ||
    product.description.toLowerCase().includes(q)
  );
}

export function queryProducts(
  filters: Partial<ProductFilters> = {},
): PaginatedProducts {
  const { products } = getStore();

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const search = filters.search ?? '';
  const status = filters.status ?? '';
  const category = filters.category ?? '';

  const filtered = products.filter((product) => {
    if (status && product.status !== status) return false;
    if (category && product.category !== category) return false;
    return matchesSearch(product, search);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return { items, total, page: safePage, pageSize, totalPages };
}

export async function listProducts(
  filters: Partial<ProductFilters> = {},
): Promise<PaginatedProducts> {
  await simulateNetwork(400);
  return queryProducts(filters);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  await simulateNetwork(500, 0.05);

  const store = getStore();
  const now = new Date().toISOString();
  const product: Product = {
    id: crypto.randomUUID(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  store.products = [product, ...store.products];
  return product;
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<Product> {
  await simulateNetwork(500, 0.08);

  const store = getStore();
  const index = store.products.findIndex((p) => p.id === id);
  if (index === -1) {
    throw new ProductNotFoundError(id);
  }

  const updated: Product = {
    ...store.products[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  store.products = [
    ...store.products.slice(0, index),
    updated,
    ...store.products.slice(index + 1),
  ];
  return updated;
}

export async function deleteProduct(id: string): Promise<void> {
  await simulateNetwork(400, 0.08);

  const store = getStore();
  if (!store.products.some((p) => p.id === id)) {
    throw new ProductNotFoundError(id);
  }
  store.products = store.products.filter((p) => p.id !== id);
}

export async function isSkuUnique(
  sku: string,
  excludeId?: string,
): Promise<boolean> {
  await simulateNetwork(400);
  const { products } = getStore();
  const normalized = sku.trim().toUpperCase();
  return !products.some(
    (p) => p.sku.toUpperCase() === normalized && p.id !== excludeId,
  );
}

export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`Product not found: ${id}`);
    this.name = 'ProductNotFoundError';
  }
}

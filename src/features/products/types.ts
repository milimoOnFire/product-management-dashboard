export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Clothing',
  'Home',
  'Sports',
  'Books',
] as const;

export const PRODUCT_STATUSES = ['active', 'draft', 'archived'] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  price: number;
  weight: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  price: number;
  weight: number;
  stock: number;
}

export interface ProductFilters {
  search: string;
  status: ProductStatus | '';
  category: ProductCategory | '';
  page: number;
  pageSize: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const DEFAULT_PAGE_SIZE = 20;

export type ListViewMode = 'table' | 'scroll';

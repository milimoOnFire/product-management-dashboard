import type {
  ListViewMode,
  ProductCategory,
  ProductFilters,
  ProductStatus,
} from '../types';
import {
  DEFAULT_PAGE_SIZE,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
} from '../types';

export function parsePage(value: string | null | undefined): number {
  const page = Number(value);
  return Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
}

export function parseStatus(
  value: string | null | undefined,
): ProductStatus | '' {
  if (!value) return '';
  return (PRODUCT_STATUSES as readonly string[]).includes(value)
    ? (value as ProductStatus)
    : '';
}

export function parseCategory(
  value: string | null | undefined,
): ProductCategory | '' {
  if (!value) return '';
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value)
    ? (value as ProductCategory)
    : '';
}

export function parseViewMode(value: string | null | undefined): ListViewMode {
  return value === 'scroll' ? 'scroll' : 'table';
}

type ParamSource = {
  get: (key: string) => string | null | undefined;
};

export function parseProductFilters(params: ParamSource): ProductFilters {
  return {
    search: params.get('search') ?? '',
    status: parseStatus(params.get('status')),
    category: parseCategory(params.get('category')),
    page: parsePage(params.get('page')),
    pageSize: DEFAULT_PAGE_SIZE,
  };
}

export function fromSearchParamsObject(
  params: Record<string, string | string[] | undefined>,
): ParamSource {
  return {
    get: (key) => {
      const value = params[key];
      return Array.isArray(value) ? value[0] : value;
    },
  };
}

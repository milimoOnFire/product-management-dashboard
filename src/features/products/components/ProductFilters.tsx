'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { INPUT_CLASS, LABEL_CLASS } from '@/components/ui/fieldStyles';
import { useDebounce } from '@/lib/useDebounce';
import type { ProductCategory, ProductStatus } from '../types';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '../types';

interface ProductFiltersProps {
  search: string;
  status: ProductStatus | '';
  category: ProductCategory | '';
  onSearchChange: (search: string) => void;
  onStatusChange: (status: ProductStatus | '') => void;
  onCategoryChange: (category: ProductCategory | '') => void;
  onReset: () => void;
}

export function ProductFilters({
  search,
  status,
  category,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onReset,
}: ProductFiltersProps) {
  const [localSearch, setLocalSearch] = useState(search);
  const debouncedSearch = useDebounce(localSearch, 350);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    if (debouncedSearch !== search) {
      onSearchChange(debouncedSearch);
    }
  }, [debouncedSearch, search, onSearchChange]);

  const hasFilters = Boolean(search || status || category);

  return (
    <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,2fr)_1fr_1fr_auto]">
      <div>
        <label htmlFor="search" className={LABEL_CLASS}>
          Search
        </label>
        <input
          id="search"
          type="search"
          className={INPUT_CLASS}
          placeholder="Search by name, SKU, or description..."
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          autoComplete="off"
        />
      </div>

      <div>
        <label htmlFor="status" className={LABEL_CLASS}>
          Status
        </label>
        <select
          id="status"
          className={INPUT_CLASS}
          value={status}
          onChange={(e) => onStatusChange(e.target.value as ProductStatus | '')}
        >
          <option value="">All statuses</option>
          {PRODUCT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="category" className={LABEL_CLASS}>
          Category
        </label>
        <select
          id="category"
          className={INPUT_CLASS}
          value={category}
          onChange={(e) =>
            onCategoryChange(e.target.value as ProductCategory | '')
          }
        >
          <option value="">All categories</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <Button variant="ghost" onClick={onReset}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

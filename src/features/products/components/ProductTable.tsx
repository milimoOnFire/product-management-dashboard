'use client';

import { memo } from 'react';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import type { Product } from '../types';

interface ProductTableProps {
  products: Product[];
  isLoading: boolean;
  isFetching: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  deletingId?: string | null;
  updatingId?: string | null;
}

const CELL_CLASS = 'border-b border-slate-200 px-4 py-3.5 align-top';

const ProductRow = memo(function ProductRow({
  product,
  onEdit,
  onDelete,
  isDeleting,
  isUpdating,
}: {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  isDeleting: boolean;
  isUpdating: boolean;
}) {
  return (
    <tr
      className={
        isUpdating ? 'bg-primary-light' : 'transition-colors hover:bg-slate-100'
      }
    >
      <td className={CELL_CLASS}>
        <code className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[0.8rem] text-slate-700">
          {product.sku}
        </code>
      </td>
      <td className={CELL_CLASS}>
        <span className="block font-semibold text-slate-900">
          {product.name}
        </span>
        <span className="mt-0.5 block max-w-[280px] overflow-hidden text-ellipsis whitespace-nowrap text-[0.8rem] text-slate-500">
          {product.description}
        </span>
      </td>
      <td className={CELL_CLASS}>{product.category}</td>
      <td className={CELL_CLASS}>
        <StatusBadge status={product.status} />
      </td>
      <td className={CELL_CLASS}>${product.price.toFixed(2)}</td>
      <td className={CELL_CLASS}>{product.stock}</td>
      <td className={CELL_CLASS}>
        {product.category === 'Electronics' ? `${product.weight} kg` : '—'}
      </td>
      <td className={CELL_CLASS}>
        <div className="flex justify-end gap-1 whitespace-nowrap">
          <Button variant="ghost" size="sm" onClick={() => onEdit(product)}>
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => onDelete(product)}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </td>
    </tr>
  );
});

export function ProductTable({
  products,
  isLoading,
  isFetching,
  onEdit,
  onDelete,
  deletingId,
  updatingId,
}: ProductTableProps) {
  if (isLoading) {
    return <TableSkeleton />;
  }

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 px-4 py-12 text-center text-slate-500">
        <p className="m-0">No products match your filters.</p>
        <p className="m-0 mt-2 text-sm">
          Try adjusting search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-x-auto rounded-lg border border-slate-200 bg-white ${
        isFetching ? 'opacity-85' : ''
      }`}
    >
      {isFetching && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 animate-shimmer bg-gradient-to-r from-transparent via-primary to-transparent"
        />
      )}
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {['SKU', 'Name', 'Category', 'Status', 'Price', 'Stock', 'Weight'].map(
              (heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap border-b border-slate-200 bg-slate-50 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  {heading}
                </th>
              ),
            )}
            <th
              aria-label="Actions"
              className="border-b border-slate-200 bg-slate-50 px-4 py-3.5"
            />
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              onEdit={onEdit}
              onDelete={onDelete}
              isDeleting={deletingId === product.id}
              isUpdating={updatingId === product.id}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

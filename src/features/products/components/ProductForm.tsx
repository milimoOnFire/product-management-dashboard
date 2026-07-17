'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import {
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
  LABEL_CLASS,
} from '@/components/ui/fieldStyles';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useDebounce } from '@/lib/useDebounce';
import { validateSkuUnique } from '../hooks/useProducts';
import {
  productFormSchema,
  type ProductFormOutput,
  type ProductFormValues,
} from '../schemas/product';
import type { Product, ProductInput } from '../types';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '../types';

interface ProductFormProps {
  product?: Product;
  onSubmit: (input: ProductInput) => Promise<void>;
  onCancel: () => void;
  serverError?: string | null;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-1 block text-xs text-red-600">{message}</span>;
}

export function ProductForm({
  product,
  onSubmit,
  onCancel,
  serverError,
}: ProductFormProps) {
  const isEditing = Boolean(product);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    setError,
    clearErrors,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema),
    mode: 'onTouched',
    defaultValues: product
      ? {
          sku: product.sku,
          name: product.name,
          description: product.description,
          category: product.category,
          status: product.status,
          price: String(product.price),
          weight: String(product.weight),
          stock: String(product.stock),
        }
      : {
          sku: '',
          name: '',
          description: '',
          category: 'Electronics',
          status: 'draft',
          price: '',
          weight: '0',
          stock: '0',
        },
  });

  const category = watch('category');
  const sku = watch('sku');
  const debouncedSku = useDebounce(sku, 500);
  const [isCheckingSku, setIsCheckingSku] = useState(false);

  useEffect(() => {
    trigger('weight');
  }, [category, trigger]);

  useEffect(() => {
    const trimmed = debouncedSku.trim();

    if (!trimmed || trimmed.length < 3) {
      setIsCheckingSku(false);
      return;
    }

    let cancelled = false;
    setIsCheckingSku(true);

    validateSkuUnique(trimmed, product?.id)
      .then((result) => {
        if (cancelled) return;
        if (result !== true) {
          setError('sku', { type: 'async', message: result });
          return;
        }
        const { error } = getFieldState('sku');
        if (error?.type === 'async') {
          clearErrors('sku');
        }
      })
      .finally(() => {
        if (!cancelled) setIsCheckingSku(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSku, product?.id, setError, clearErrors, getFieldState]);

  const submitHandler = handleSubmit(async (values) => {
    const skuResult = await validateSkuUnique(values.sku, product?.id);
    if (skuResult !== true) {
      setError('sku', { type: 'async', message: skuResult });
      return;
    }

    await onSubmit(values);
  });

  const fieldClass = (hasError: boolean) =>
    `${INPUT_CLASS} ${hasError ? INPUT_ERROR_CLASS : ''}`;

  return (
    <form onSubmit={submitHandler} noValidate>
      {serverError && (
        <div
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sku" className={LABEL_CLASS}>
            SKU *
          </label>
          <input
            id="sku"
            className={fieldClass(Boolean(errors.sku))}
            {...register('sku')}
            aria-invalid={Boolean(errors.sku)}
          />
          <FieldError message={errors.sku?.message} />
          {isCheckingSku && sku && (
            <span className="mt-1 block">
              <LoadingSpinner label="Checking SKU..." size="sm" />
            </span>
          )}
        </div>

        <div>
          <label htmlFor="name" className={LABEL_CLASS}>
            Name *
          </label>
          <input
            id="name"
            className={fieldClass(Boolean(errors.name))}
            {...register('name')}
            aria-invalid={Boolean(errors.name)}
          />
          <FieldError message={errors.name?.message} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className={LABEL_CLASS}>
            Description *
          </label>
          <textarea
            id="description"
            rows={3}
            className={`${fieldClass(Boolean(errors.description))} resize-y`}
            {...register('description')}
            aria-invalid={Boolean(errors.description)}
          />
          <FieldError message={errors.description?.message} />
        </div>

        <div>
          <label htmlFor="category" className={LABEL_CLASS}>
            Category *
          </label>
          <select
            id="category"
            className={fieldClass(Boolean(errors.category))}
            {...register('category')}
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <FieldError message={errors.category?.message} />
        </div>

        <div>
          <label htmlFor="status" className={LABEL_CLASS}>
            Status *
          </label>
          <select
            id="status"
            className={fieldClass(Boolean(errors.status))}
            {...register('status')}
          >
            {PRODUCT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <FieldError message={errors.status?.message} />
        </div>

        <div>
          <label htmlFor="price" className={LABEL_CLASS}>
            Price (USD) *
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            className={fieldClass(Boolean(errors.price))}
            {...register('price')}
            aria-invalid={Boolean(errors.price)}
          />
          <FieldError message={errors.price?.message} />
        </div>

        <div>
          <label htmlFor="weight" className={LABEL_CLASS}>
            Weight (kg){category === 'Electronics' ? ' *' : ''}
          </label>
          <input
            id="weight"
            type="number"
            step="0.01"
            min="0"
            className={fieldClass(Boolean(errors.weight))}
            {...register('weight')}
            aria-invalid={Boolean(errors.weight)}
          />
          <FieldError message={errors.weight?.message} />
          {category === 'Electronics' && !errors.weight && (
            <span className="mt-1 block text-xs text-slate-500">
              Required for Electronics products
            </span>
          )}
        </div>

        <div>
          <label htmlFor="stock" className={LABEL_CLASS}>
            Stock *
          </label>
          <input
            id="stock"
            type="number"
            step="1"
            min="0"
            className={fieldClass(Boolean(errors.stock))}
            {...register('stock')}
            aria-invalid={Boolean(errors.stock)}
          />
          <FieldError message={errors.stock?.message} />
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting || isCheckingSku}
        >
          {isSubmitting
            ? 'Saving...'
            : isEditing
              ? 'Save changes'
              : 'Add product'}
        </Button>
      </div>
    </form>
  );
}

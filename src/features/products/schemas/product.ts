import { z } from 'zod';
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from '../types';

function electronicsWeightRule(
  data: { category: string; weight: number },
  ctx: z.RefinementCtx,
) {
  if (data.category === 'Electronics' && data.weight <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['weight'],
      message: 'Weight must be greater than 0 for Electronics',
    });
  }
}

const skuSchema = z
  .string()
  .trim()
  .min(1, 'SKU is required')
  .min(3, 'SKU must be at least 3 characters')
  .max(20, 'SKU must be at most 20 characters')
  .regex(/^[A-Za-z0-9-]+$/, 'SKU may only contain letters, numbers, and hyphens');

const nameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name must be at most 100 characters');

const descriptionSchema = z
  .string()
  .trim()
  .min(1, 'Description is required')
  .min(10, 'Description must be at least 10 characters')
  .max(500, 'Description must be at most 500 characters');

const categorySchema = z.enum(PRODUCT_CATEGORIES, {
  errorMap: () => ({ message: 'Category is required' }),
});

const statusSchema = z.enum(PRODUCT_STATUSES, {
  errorMap: () => ({ message: 'Status is required' }),
});

export const productInputSchema = z
  .object({
    sku: skuSchema,
    name: nameSchema,
    description: descriptionSchema,
    category: categorySchema,
    status: statusSchema,
    price: z
      .number({ invalid_type_error: 'Price must be a number' })
      .min(0, 'Price cannot be negative')
      .max(99999, 'Price must be at most 99999'),
    weight: z
      .number({ invalid_type_error: 'Weight must be a number' })
      .min(0, 'Weight cannot be negative'),
    stock: z
      .number({ invalid_type_error: 'Stock must be a number' })
      .int('Stock must be a whole number')
      .min(0, 'Stock cannot be negative')
      .max(100000, 'Stock must be at most 100000'),
  })
  .superRefine(electronicsWeightRule);

function numberField(inner: z.ZodNumber, requiredMessage: string) {
  return z
    .string()
    .min(1, requiredMessage)
    .pipe(z.coerce.number({ invalid_type_error: 'Must be a number' }))
    .pipe(inner);
}

export const productFormSchema = z
  .object({
    sku: skuSchema,
    name: nameSchema,
    description: descriptionSchema,
    category: categorySchema,
    status: statusSchema,
    price: numberField(
      z
        .number({ invalid_type_error: 'Price must be a number' })
        .min(0, 'Price cannot be negative')
        .max(99999, 'Price must be at most 99999'),
      'Price is required',
    ),
    weight: z
      .string()
      .transform((v) => (v.trim() === '' ? '0' : v))
      .pipe(z.coerce.number({ invalid_type_error: 'Weight must be a number' }))
      .pipe(z.number().min(0, 'Weight cannot be negative')),
    stock: numberField(
      z
        .number({ invalid_type_error: 'Stock must be a number' })
        .int('Stock must be a whole number')
        .min(0, 'Stock cannot be negative')
        .max(100000, 'Stock must be at most 100000'),
      'Stock is required',
    ),
  })
  .superRefine(electronicsWeightRule);

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductFormOutput = z.output<typeof productFormSchema>;

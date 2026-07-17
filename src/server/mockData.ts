import type {
  Product,
  ProductCategory,
  ProductStatus,
} from '@/features/products/types';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
} from '@/features/products/types';

const ADJECTIVES = [
  'Premium',
  'Classic',
  'Modern',
  'Compact',
  'Pro',
  'Essential',
  'Deluxe',
  'Smart',
];

const NOUNS = [
  'Headphones',
  'Jacket',
  'Lamp',
  'Ball',
  'Novel',
  'Monitor',
  'Sneakers',
  'Blender',
  'Racket',
  'Guide',
  'Keyboard',
  'Backpack',
  'Chair',
  'Mat',
  'Cookbook',
];

function generateSku(index: number, category: ProductCategory): string {
  const prefix = category.slice(0, 3).toUpperCase();
  return `${prefix}-${String(index).padStart(5, '0')}`;
}

export function generateMockProducts(count: number): Product[] {
  const now = new Date().toISOString();
  return Array.from({ length: count }, (_, i) => {
    const index = i + 1;
    const category: ProductCategory =
      PRODUCT_CATEGORIES[i % PRODUCT_CATEGORIES.length];
    const status: ProductStatus = PRODUCT_STATUSES[i % PRODUCT_STATUSES.length];
    const name = `${ADJECTIVES[i % ADJECTIVES.length]} ${NOUNS[Math.floor(i / 3) % NOUNS.length]} ${index}`;

    return {
      id: `seed-${index}`,
      sku: generateSku(index, category),
      name,
      description: `High-quality ${name.toLowerCase()} for everyday use.`,
      category,
      status,
      price: Math.round((9.99 + (i % 500) * 1.37) * 100) / 100,
      weight: category === 'Electronics' ? 0.5 + (i % 10) : 0,
      stock: (i * 7) % 250,
      createdAt: now,
      updatedAt: now,
    };
  });
}

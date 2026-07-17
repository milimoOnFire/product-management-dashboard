import { NextRequest, NextResponse } from 'next/server';
import { parseProductFilters } from '@/features/products/lib/filterParams';
import { productInputSchema } from '@/features/products/schemas/product';
import { createProduct, listProducts } from '@/server/productStore';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const filters = parseProductFilters(searchParams);

  const pageSize = Number(searchParams.get('pageSize'));
  if (Number.isFinite(pageSize) && pageSize >= 1 && pageSize <= 100) {
    filters.pageSize = Math.floor(pageSize);
  }

  const result = await listProducts(filters);
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = productInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: 'Invalid product data', issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const created = await createProduct(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Create failed' },
      { status: 500 },
    );
  }
}
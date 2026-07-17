import { NextRequest, NextResponse } from 'next/server';
import { productInputSchema } from '@/features/products/schemas/product';
import {
  deleteProduct,
  ProductNotFoundError,
  updateProduct,
} from '@/server/productStore';

type RouteContext = { params: Promise<{ id: string }> };

function errorResponse(error: unknown) {
  if (error instanceof ProductNotFoundError) {
    return NextResponse.json({ message: error.message }, { status: 404 });
  }
  return NextResponse.json(
    { message: error instanceof Error ? error.message : 'Operation failed' },
    { status: 500 },
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = productInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: 'Invalid product data', issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const updated = await updateProduct(id, parsed.data);
    return NextResponse.json(updated);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    await deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

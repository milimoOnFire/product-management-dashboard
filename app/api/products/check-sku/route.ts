import { NextRequest, NextResponse } from 'next/server';
import { isSkuUnique } from '@/server/productStore';

export async function GET(request: NextRequest) {
  const sku = request.nextUrl.searchParams.get('sku')?.trim();
  const excludeId = request.nextUrl.searchParams.get('excludeId') ?? undefined;

  if (!sku) {
    return NextResponse.json({ message: 'sku is required' }, { status: 400 });
  }

  const unique = await isSkuUnique(sku, excludeId);
  return NextResponse.json({ unique });
}

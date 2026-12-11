import { NextResponse } from 'next/server';
import { getProductByHandle, cartAddUrl, cartMultiUrl } from '@/lib/shopify';
import { stushName } from '@/lib/stush-catalog';

// 2026-11-19: STUSH checkout hands off to Shopify checkout (Shop Pay, PayPal,
// Google Pay, Venmo, cards, discount codes, abandoned-checkout capture).
// 2026-12-11: accepts a whole bag ({ lines: [...] }) so customers can add
// several pieces before checking out. Single-item ({ productHandle, variantId })
// requests still work for old links.
const cleanId = value => String(value || '').replace(/^gid:\/\/shopify\/ProductVariant\//, '');
const clampQty = value => Math.max(1, Math.min(10, Number(value) || 1));

export async function POST(request) {
  try {
    const body = await request.json();

    if (Array.isArray(body?.lines)) {
      const lines = body.lines.filter(line => line?.productHandle && line?.variantId).slice(0, 40);
      if (!lines.length) return NextResponse.json({ message: 'Your bag is empty.' }, { status: 400 });

      const handles = [...new Set(lines.map(line => line.productHandle))];
      const products = new Map(await Promise.all(handles.map(async handle => [handle, await getProductByHandle(handle)])));
      const unavailable = [];
      const valid = [];
      for (const line of lines) {
        const product = products.get(line.productHandle);
        const variant = product?.variants?.find(item => String(item.id) === cleanId(line.variantId));
        if (!variant || variant.available === false) {
          unavailable.push({ variantId: cleanId(line.variantId), title: product ? stushName(product) : line.productHandle });
        } else {
          valid.push({ variantId: variant.id, quantity: clampQty(line.quantity) });
        }
      }
      if (unavailable.length) {
        return NextResponse.json({
          message: `${unavailable.map(item => item.title).join(', ')} just sold out in that size or color. Remove it to continue.`,
          unavailable,
        }, { status: 409 });
      }
      return NextResponse.json({ checkoutUrl: cartMultiUrl(valid), provider: 'shopify' });
    }

    const { productHandle, variantId, quantity = 1 } = body || {};
    if (!productHandle || !variantId) {
      return NextResponse.json({ message: 'Choose an available product option.' }, { status: 400 });
    }
    const product = await getProductByHandle(productHandle);
    const variant = product?.variants?.find(item => String(item.id) === cleanId(variantId));
    if (!variant || variant.available === false) {
      return NextResponse.json({ message: 'That size or color just sold out. Choose another option.' }, { status: 409 });
    }
    return NextResponse.json({ checkoutUrl: cartAddUrl(variant.id, clampQty(quantity)), provider: 'shopify' });
  } catch (error) {
    console.error('STUSH checkout error', error);
    return NextResponse.json({ message: 'Checkout is temporarily unavailable. Please try again.' }, { status: 500 });
  }
}

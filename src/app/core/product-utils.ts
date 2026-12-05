import { Product, ProductVariant } from './models';

/** First variant in stock, otherwise the first variant. */
export function defaultVariant(p: Product): ProductVariant {
  return p.variants.find(v => v.stock > 0) ?? p.variants[0];
}

export function findVariant(p: Product, variantId?: string | null): ProductVariant {
  return p.variants.find(v => v.id === variantId) ?? defaultVariant(p);
}

export function minPrice(p: Product): number {
  return Math.min(...p.variants.map(v => v.price));
}

export function isOnSale(p: Product): boolean {
  return p.variants.some(v => !!v.oldPrice && v.oldPrice > v.price);
}

export function inStock(p: Product): boolean {
  return p.variants.some(v => v.stock > 0);
}

export function discountPercent(v: ProductVariant): number {
  return v.oldPrice && v.oldPrice > v.price ? Math.round((1 - v.price / v.oldPrice) * 100) : 0;
}

/** Lowercase, strip Romanian diacritics, for accent-insensitive search. */
export function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function stockLabel(v: ProductVariant): { text: string; level: 'out' | 'low' | 'in' } {
  if (v.stock <= 0) return { text: 'Stoc epuizat', level: 'out' };
  if (v.stock <= 5) return { text: `Doar ${v.stock} în stoc`, level: 'low' };
  return { text: 'În stoc', level: 'in' };
}

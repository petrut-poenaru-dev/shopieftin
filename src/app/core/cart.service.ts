import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { AnalyticsService } from './analytics.service';
import { CatalogService } from './catalog.service';
import { CartItem, CartLine } from './models';
import { StorageService } from './storage.service';

export const FREE_SHIPPING_THRESHOLD = 200;
export const SHIPPING_FEE = 19;
const KEY = 'cart';
const MAX_QTY = 99;

/** Cart state, persisted in localStorage (demo – no backend). */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly items$ = new BehaviorSubject<CartItem[]>([]);

  readonly lines$: Observable<CartLine[]> = this.items$.pipe(map(items => this.resolve(items)));
  readonly count$ = this.items$.pipe(map(items => items.reduce((n, i) => n + i.qty, 0)));
  readonly subtotal$ = this.lines$.pipe(map(lines => lines.reduce((s, l) => s + l.lineTotal, 0)));

  constructor(private catalog: CatalogService, private storage: StorageService, private analytics: AnalyticsService) {
    const saved = this.storage.get<CartItem[]>(KEY, []);
    // Drop anything that no longer exists in the catalog.
    this.items$.next(this.resolve(Array.isArray(saved) ? saved : []).map(({ productId, variantId, qty }) => ({ productId, variantId, qty })));
  }

  get snapshot(): CartLine[] {
    return this.resolve(this.items$.value);
  }

  /** Adds `qty` units of a variant; clamps to available stock. Returns the quantity actually in cart. */
  add(productId: string, variantId: string, qty = 1): number {
    const items = [...this.items$.value];
    const existing = items.find(i => i.productId === productId && i.variantId === variantId);
    const stock = this.stockOf(productId, variantId);
    const wanted = (existing?.qty ?? 0) + Math.max(1, Math.floor(qty));
    const next = Math.min(wanted, stock, MAX_QTY);
    if (next <= 0) return 0;
    if (existing) existing.qty = next;
    else items.push({ productId, variantId, qty: next });
    this.commit(items.map(i => ({ ...i })));
    this.analytics.track(productId, 'add_to_cart');
    return next;
  }

  setQty(productId: string, variantId: string, qty: number): void {
    const stock = this.stockOf(productId, variantId);
    const q = Math.min(Math.max(0, Math.floor(qty) || 0), stock, MAX_QTY);
    if (q === 0) return this.remove(productId, variantId);
    this.commit(this.items$.value.map(i => (i.productId === productId && i.variantId === variantId ? { ...i, qty: q } : i)));
  }

  remove(productId: string, variantId: string): void {
    this.commit(this.items$.value.filter(i => !(i.productId === productId && i.variantId === variantId)));
  }

  clear(): void {
    this.commit([]);
  }

  stockOf(productId: string, variantId: string): number {
    return this.catalog.productById(productId)?.variants.find(v => v.id === variantId)?.stock ?? 0;
  }

  shippingFor(subtotal: number): number {
    return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  }

  private commit(items: CartItem[]): void {
    this.items$.next(items);
    this.storage.set(KEY, items);
  }

  private resolve(items: CartItem[]): CartLine[] {
    const lines: CartLine[] = [];
    for (const i of items) {
      const product = this.catalog.productById(i.productId);
      const variant = product?.variants.find(v => v.id === i.variantId);
      if (!product || !variant || !(i.qty > 0)) continue;
      lines.push({ ...i, product, variant, lineTotal: variant.price * i.qty });
    }
    return lines;
  }
}

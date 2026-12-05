import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from './models';

export interface Toast {
  id: number;
  text: string;
  link?: { label: string; action: 'cart' | 'wishlist' | 'compare' };
}

/** Global UI state: overlays (cart drawer, mobile menu, quick view) and toasts. */
@Injectable({ providedIn: 'root' })
export class UiService {
  readonly cartOpen$ = new BehaviorSubject(false);
  readonly menuOpen$ = new BehaviorSubject(false);
  readonly quickView$ = new BehaviorSubject<{ product: Product; variantId?: string } | null>(null);
  readonly toasts$ = new BehaviorSubject<Toast[]>([]);
  private toastSeq = 0;

  openCart(): void {
    this.menuOpen$.next(false);
    this.quickView$.next(null);
    this.cartOpen$.next(true);
  }

  closeCart(): void {
    this.cartOpen$.next(false);
  }

  openMenu(): void {
    this.menuOpen$.next(true);
  }

  closeMenu(): void {
    this.menuOpen$.next(false);
  }

  openQuickView(product: Product, variantId?: string): void {
    this.quickView$.next({ product, variantId });
  }

  closeQuickView(): void {
    this.quickView$.next(null);
  }

  toast(text: string, link?: Toast['link']): void {
    const t: Toast = { id: ++this.toastSeq, text, link };
    this.toasts$.next([...this.toasts$.value, t].slice(-3));
    setTimeout(() => this.dismiss(t.id), 3500);
  }

  dismiss(id: number): void {
    this.toasts$.next(this.toasts$.value.filter(t => t.id !== id));
  }
}

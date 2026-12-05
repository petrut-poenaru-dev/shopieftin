import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { CompareService, WishlistService } from '../../core/id-list.service';
import { Category, Product, ProductVariant } from '../../core/models';
import { discountPercent, stockLabel } from '../../core/product-utils';
import { UiService } from '../../core/ui.service';
import { PHONE_DISPLAY, whatsappUrl } from '../../core/whatsapp';
import { formatLei } from '../pipes';

/**
 * Product info + variant selector + add-to-cart.
 * Shared by the product page and the quick-view modal so both use the same data and logic.
 */
@Component({
    selector: 'app-product-buy',
    templateUrl: './product-buy.component.html',
    styleUrls: ['./product-buy.component.scss'],
    standalone: false
})
export class ProductBuyComponent implements OnChanges {
  @Input() product!: Product;
  @Input() variant!: ProductVariant;
  /** Quick view: smaller title and a link to the full page. */
  @Input() compact = false;
  @Output() variantChange = new EventEmitter<ProductVariant>();

  qty = 1;
  category?: Category;
  readonly phone = PHONE_DISPLAY;

  constructor(
    private catalog: CatalogService,
    private cart: CartService,
    public wishlist: WishlistService,
    public compare: CompareService,
    private ui: UiService,
  ) {}

  ngOnChanges(ch: SimpleChanges): void {
    if (ch['product']) this.category = this.catalog.categoryById(this.product.categoryId);
    if (ch['variant'] || ch['product']) this.qty = Math.max(1, Math.min(this.qty, this.variant.stock || 1));
  }

  get discount(): number {
    return discountPercent(this.variant);
  }

  get stock() {
    return stockLabel(this.variant);
  }

  get inCart(): number {
    return this.cart.snapshot.find(l => l.productId === this.product.id && l.variantId === this.variant.id)?.qty ?? 0;
  }

  get maxQty(): number {
    return Math.max(1, Math.min(99, this.variant.stock - this.inCart));
  }

  /** Comandă directă a produsului afișat, cu cantitatea aleasă. */
  get whatsappLink(): string {
    const variant = this.product.variants.length > 1 ? ` (${this.variant.colorName})` : '';
    return whatsappUrl(
      `Bună ziua! Aș dori să comand: ${this.product.name}${variant} × ${this.qty} – ${formatLei(this.variant.price * this.qty)}.`,
    );
  }

  get canAdd(): boolean {
    return this.variant.stock - this.inCart > 0;
  }

  select(v: ProductVariant): void {
    if (v.id === this.variant.id) return;
    this.variantChange.emit(v);
  }

  /** Arrow-key navigation inside the colour radiogroup. */
  onSwatchKey(e: KeyboardEvent, index: number): void {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const list = this.product.variants;
    const next = list[(index + delta + list.length) % list.length];
    this.select(next);
    const group = (e.currentTarget as HTMLElement).parentElement;
    setTimeout(() => group?.querySelectorAll<HTMLElement>('[role=radio]')[list.indexOf(next)]?.focus());
  }

  addToCart(): void {
    const before = this.inCart;
    const after = this.cart.add(this.product.id, this.variant.id, this.qty);
    const added = after - before;
    if (added <= 0) {
      this.ui.toast('Ai adăugat deja tot stocul disponibil pentru această variantă.');
      return;
    }
    if (added < this.qty) this.ui.toast(`Am adăugat doar ${added} buc. – atât mai este în stoc.`);
    this.qty = 1;
    this.ui.closeQuickView();
    this.ui.openCart();
  }

  toggleWishlist(): void {
    const on = this.wishlist.toggle(this.product.id);
    this.ui.toast(on ? 'Adăugat la favorite.' : 'Eliminat din favorite.');
  }

  toggleCompare(): void {
    const on = this.compare.toggle(this.product.id);
    this.ui.toast(on ? 'Adăugat la comparație.' : 'Eliminat din comparație.', on ? { label: 'Compară', action: 'compare' } : undefined);
  }

  close(): void {
    this.ui.closeQuickView();
  }
}

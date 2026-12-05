import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { CompareService, WishlistService } from '../../core/id-list.service';
import { Product, ProductVariant } from '../../core/models';
import { defaultVariant, discountPercent, inStock } from '../../core/product-utils';
import { UiService } from '../../core/ui.service';

@Component({
    selector: 'app-product-card',
    templateUrl: './product-card.component.html',
    styleUrls: ['./product-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.Default,
    standalone: false
})
export class ProductCardComponent implements OnChanges {
  @Input() product!: Product;
  variant!: ProductVariant;
  categoryName = '';
  categorySlug = '';

  constructor(
    private catalog: CatalogService,
    private cart: CartService,
    public wishlist: WishlistService,
    public compare: CompareService,
    private ui: UiService,
  ) {}

  ngOnChanges(): void {
    this.variant = defaultVariant(this.product);
    const cat = this.catalog.categoryById(this.product.categoryId);
    this.categoryName = cat?.name ?? '';
    this.categorySlug = cat?.slug ?? '';
  }

  get discount(): number {
    return discountPercent(this.variant);
  }

  get isNew(): boolean {
    return this.product.tags.includes('new');
  }

  get soldOut(): boolean {
    return !inStock(this.product);
  }

  selectVariant(v: ProductVariant): void {
    this.variant = v;
  }

  addToCart(): void {
    if (this.product.variants.length > 1 && this.variant.stock <= 0) {
      this.quickView();
      return;
    }
    const added = this.cart.add(this.product.id, this.variant.id, 1);
    if (added) this.ui.openCart();
    else this.ui.toast('Varianta selectată nu mai este în stoc.');
  }

  toggleWishlist(): void {
    const on = this.wishlist.toggle(this.product.id);
    this.ui.toast(on ? `„${this.product.name}” a fost adăugat la favorite.` : 'Produs eliminat din favorite.', on ? { label: 'Vezi favoritele', action: 'wishlist' } : undefined);
  }

  toggleCompare(): void {
    const on = this.compare.toggle(this.product.id);
    this.ui.toast(on ? `„${this.product.name}” a fost adăugat la comparație.` : 'Produs eliminat din comparație.', on ? { label: 'Compară', action: 'compare' } : undefined);
  }

  quickView(): void {
    this.ui.openQuickView(this.product, this.variant.id);
  }
}

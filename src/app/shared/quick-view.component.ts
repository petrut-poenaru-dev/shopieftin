import { Component } from '@angular/core';
import { Product, ProductVariant } from '../core/models';
import { findVariant } from '../core/product-utils';
import { UiService } from '../core/ui.service';

@Component({
    selector: 'app-quick-view',
    template: `
    <ng-container *ngIf="ui.quickView$ | async as qv">
      <div class="backdrop" (click)="ui.closeQuickView()"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="qv-title" appTrapFocus (escape)="ui.closeQuickView()"
        *ngIf="sync(qv.product, qv.variantId) as v">
        <button type="button" class="close icon-btn" (click)="ui.closeQuickView()" aria-label="Închide vizualizarea rapidă" data-autofocus>
          <app-icon name="close"></app-icon>
        </button>
        <div class="grid">
          <app-gallery [images]="v.images" [alt]="qv.product.name + ', ' + v.colorName"></app-gallery>
          <div class="info">
            <app-product-buy [product]="qv.product" [variant]="v" [compact]="true" (variantChange)="variant = $event"></app-product-buy>
          </div>
        </div>
      </div>
    </ng-container>`,
    styles: [`
    .modal { position: fixed; z-index: 402; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(920px, calc(100vw - 24px));
      max-height: calc(100vh - 24px); overflow: auto; background: #fff; box-shadow: var(--shadow); animation: pop .2s ease; }
    @keyframes pop { from { opacity: 0; transform: translate(-50%, -46%); } }
    .grid { display: grid; grid-template-columns: 1fr 1fr; }
    .info { padding: 34px 30px; }
    .close { position: absolute; right: 8px; top: 8px; z-index: 2; background: #fff; }
    @media (max-width: 767px) {
      .modal { top: auto; bottom: 0; transform: translateX(-50%); width: 100vw; max-height: 92vh; animation: none; }
      .grid { grid-template-columns: 1fr; }
      .info { padding: 20px 16px 24px; }
      app-gallery { display: block; max-width: 340px; margin: 0 auto; }
    }
  `],
    standalone: false
})
export class QuickViewComponent {
  /** Variant picked inside the modal (null = use the one we were opened with). */
  variant: ProductVariant | null = null;
  private lastProduct?: Product;

  constructor(public ui: UiService) {}

  sync(product: Product, variantId?: string): ProductVariant {
    if (product !== this.lastProduct) {
      this.lastProduct = product;
      this.variant = null;
    }
    return this.variant ?? findVariant(product, variantId);
  }
}

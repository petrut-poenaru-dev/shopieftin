import { Component } from '@angular/core';
import { CartService, FREE_SHIPPING_THRESHOLD } from '../core/cart.service';
import { CartLine } from '../core/models';

@Component({
    selector: 'app-cart-page',
    template: `
    <div class="page-head"><div class="container"><h1>Coșul de cumpărături</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li aria-current="page">Coș</li></ol></div></div>
    <div class="container section-sm" *ngIf="cart.lines$ | async as lines">
      <div class="empty" *ngIf="!lines.length">
        <p>Coșul tău este gol.</p><a class="btn" routerLink="/magazin">Înapoi la magazin</a>
      </div>
      <div class="grid" *ngIf="lines.length">
        <table class="lines">
          <caption class="sr-only">Produse în coș</caption>
          <thead><tr><th scope="col" colspan="2">Produs</th><th scope="col">Preț</th><th scope="col">Cantitate</th><th scope="col">Total</th><th scope="col"><span class="sr-only">Elimină</span></th></tr></thead>
          <tbody>
            <tr *ngFor="let l of lines; trackBy: track">
              <td class="img"><img [src]="l.variant.images[0] | photo: 160 : 176" alt="" width="80" height="88" /></td>
              <td><a [routerLink]="['/produs', l.product.slug]" [queryParams]="{ v: l.variantId }" class="name">{{ l.product.name }}</a>
                <span class="var">Culoare: {{ l.variant.colorName }}</span></td>
              <td data-label="Preț">{{ l.variant.price | lei }}</td>
              <td data-label="Cantitate"><app-qty [small]="true" [value]="l.qty" [max]="l.variant.stock" [label]="l.product.name"
                (valueChange)="cart.setQty(l.productId, l.variantId, $event)"></app-qty></td>
              <td data-label="Total" class="price">{{ l.lineTotal | lei }}</td>
              <td><button type="button" class="icon-btn" (click)="cart.remove(l.productId, l.variantId)" [attr.aria-label]="'Elimină ' + l.product.name"><app-icon name="trash" size="18"></app-icon></button></td>
            </tr>
          </tbody>
        </table>
        <aside class="totals" *ngIf="cart.subtotal$ | async as sub" aria-label="Sumar comandă">
          <h2>Total coș</h2>
          <p><span>Subtotal</span><span>{{ sub | lei }}</span></p>
          <p><span>Livrare</span><span>{{ cart.shippingFor(sub) ? (cart.shippingFor(sub) | lei) : 'Gratuită' }}</span></p>
          <p class="hint" *ngIf="sub < free">Mai ai {{ free - sub | lei }} până la livrarea gratuită.</p>
          <p class="sum"><span>Total</span><strong class="price">{{ sub + cart.shippingFor(sub) | lei }}</strong></p>
          <a class="btn btn-block" routerLink="/checkout">Comandă pe WhatsApp</a>
        </aside>
      </div>
    </div>`,
    styles: [`
    .empty { text-align: center; padding: 40px; }
    .grid { display: grid; grid-template-columns: 1fr 340px; gap: 40px; align-items: start; }
    .lines { width: 100%; border-collapse: collapse; }
    th { text-align: left; font: 600 13px var(--font-head); text-transform: uppercase; padding: 10px; border-bottom: 2px solid var(--c-line); }
    td { padding: 14px 10px; border-bottom: 1px solid var(--c-line); vertical-align: middle; }
    .img img { width: 80px; height: 88px; object-fit: cover; background: var(--c-cream); }
    .name { font-weight: 700; display: block; } .name:hover { color: var(--c-olive); }
    .var { font-size: 13px; color: var(--c-muted); }
    .totals { background: var(--c-cream); padding: 26px; }
    .totals h2 { font-size: 17px; text-transform: uppercase; }
    .totals p { display: flex; justify-content: space-between; border-bottom: 1px solid var(--c-line); padding-bottom: 10px; }
    .totals .hint { font-size: 13px; color: var(--c-muted); border: 0; }
    .totals .sum { font-weight: 700; font-size: 18px; border: 0; }
    @media (max-width: 900px) {
      .grid { grid-template-columns: 1fr; }
      thead { display: none; }
      tr { display: grid; grid-template-columns: 80px 1fr 40px; gap: 4px 12px; padding: 14px 0; border-bottom: 1px solid var(--c-line); }
      td { border: 0; padding: 0; }
      td.img { grid-row: span 4; }
      td[data-label]::before { content: attr(data-label) ': '; color: var(--c-muted); font-size: 13px; }
      td:last-child { grid-column: 3; grid-row: 1; }
      td:nth-child(n+3):not(:last-child) { grid-column: 2; }
    }
  `],
    standalone: false
})
export class CartPageComponent {
  readonly free = FREE_SHIPPING_THRESHOLD;
  constructor(public cart: CartService) {}
  track = (_: number, l: CartLine) => l.productId + l.variantId;
}

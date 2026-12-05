import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CartService, FREE_SHIPPING_THRESHOLD } from '../core/cart.service';
import { CartLine } from '../core/models';
import { UiService } from '../core/ui.service';

@Component({
    selector: 'app-cart-drawer',
    template: `
    <ng-container *ngIf="ui.cartOpen$ | async">
      <div class="backdrop" (click)="ui.closeCart()"></div>
      <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" appTrapFocus (escape)="ui.closeCart()">
        <div class="drawer-head">
          <h2 id="cart-title">Coșul meu <span class="muted">({{ cart.count$ | async }})</span></h2>
          <button type="button" class="icon-btn" (click)="ui.closeCart()" aria-label="Închide coșul" data-autofocus><app-icon name="close"></app-icon></button>
        </div>

        <ng-container *ngIf="cart.lines$ | async as lines">
          <div class="empty" *ngIf="!lines.length">
            <app-icon name="bag" size="56"></app-icon>
            <p>Coșul tău este gol.</p>
            <a class="btn" routerLink="/magazin" (click)="ui.closeCart()">Înapoi la magazin</a>
          </div>

          <ul class="lines" *ngIf="lines.length" aria-label="Produse în coș">
            <li *ngFor="let l of lines; trackBy: track">
              <a [routerLink]="['/produs', l.product.slug]" [queryParams]="{ v: l.variantId }" (click)="ui.closeCart()" class="thumb" tabindex="-1" aria-hidden="true">
                <img [src]="l.variant.images[0] | photo: 140 : 155" alt="" width="70" height="78" />
              </a>
              <div class="info">
                <a class="name" [routerLink]="['/produs', l.product.slug]" [queryParams]="{ v: l.variantId }" (click)="ui.closeCart()">{{ l.product.name }}</a>
                <span class="var">Culoare: {{ l.variant.colorName }}</span>
                <div class="row">
                  <app-qty [small]="true" [value]="l.qty" [min]="1" [max]="l.variant.stock" [label]="l.product.name"
                    (valueChange)="cart.setQty(l.productId, l.variantId, $event)"></app-qty>
                  <span class="price">{{ l.lineTotal | lei }}</span>
                </div>
                <span class="unit">{{ l.qty }} × {{ l.variant.price | lei }}</span>
              </div>
              <button type="button" class="icon-btn rm" (click)="remove(l)" [attr.aria-label]="'Elimină ' + l.product.name + ' din coș'">
                <app-icon name="close" size="16"></app-icon>
              </button>
            </li>
          </ul>

          <div class="foot" *ngIf="lines.length">
            <ng-container *ngIf="cart.subtotal$ | async as sub">
              <div class="ship" *ngIf="sub < free; else freeShip">
                Mai adaugă produse de <strong>{{ free - sub | lei }}</strong> pentru livrare gratuită.
                <span class="bar"><span [style.width.%]="sub / free * 100"></span></span>
              </div>
              <ng-template #freeShip><div class="ship ok"><app-icon name="check" size="16"></app-icon> Ai livrare gratuită!</div></ng-template>
              <p class="total"><span>Subtotal:</span> <strong class="price" aria-live="polite">{{ sub | lei }}</strong></p>
            </ng-container>
            <a class="btn btn-outline btn-block" routerLink="/cos" (click)="ui.closeCart()">Vezi coșul</a>
            <a class="btn btn-block" routerLink="/checkout" (click)="ui.closeCart()">Comandă pe WhatsApp</a>
          </div>
        </ng-container>
      </aside>
    </ng-container>`,
    styles: [`
    .muted { color: var(--c-muted); font-weight: 400; }
    .empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--c-grey); padding: 30px; }
    .empty p { color: var(--c-text); font-weight: 600; }
    .lines { flex: 1; overflow: auto; padding: 0 20px; }
    li { display: flex; gap: 14px; padding: 18px 0; border-bottom: 1px solid var(--c-line); position: relative; }
    .thumb img { width: 70px; height: 78px; object-fit: cover; background: var(--c-cream); }
    .info { flex: 1; display: flex; flex-direction: column; gap: 4px; min-width: 0; padding-right: 26px; }
    .name { font-weight: 700; font-size: 14px; line-height: 1.3; }
    .name:hover { color: var(--c-olive); }
    .var, .unit { font-size: 13px; color: var(--c-muted); }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px; }
    .rm { position: absolute; right: -8px; top: 12px; width: 34px; height: 34px; }
    .foot { padding: 16px 20px 20px; border-top: 1px solid var(--c-line); display: flex; flex-direction: column; gap: 10px; }
    .ship { font-size: 13px; }
    .ship.ok { color: var(--c-olive); display: flex; gap: 6px; align-items: center; font-weight: 600; }
    .bar { display: block; height: 4px; background: var(--c-cream-2); margin-top: 6px; }
    .bar span { display: block; height: 100%; background: var(--c-olive); max-width: 100%; }
    .total { display: flex; justify-content: space-between; align-items: center; margin: 4px 0; font-weight: 700; font-size: 16px; }
  `],
    standalone: false
})
export class CartDrawerComponent {
  readonly free = FREE_SHIPPING_THRESHOLD;

  constructor(public cart: CartService, public ui: UiService, private router: Router) {}

  track = (_: number, l: CartLine) => l.productId + l.variantId;

  remove(l: CartLine): void {
    this.cart.remove(l.productId, l.variantId);
    this.ui.toast(`„${l.product.name}” a fost eliminat din coș.`);
  }
}

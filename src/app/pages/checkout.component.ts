import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AccountService } from '../core/account.service';
import { CartService } from '../core/cart.service';
import { CartLine } from '../core/models';
import { StorageService } from '../core/storage.service';
import { AnalyticsService } from '../core/analytics.service';
import { PHONE_DISPLAY, whatsappUrl } from '../core/whatsapp';
import { formatLei } from '../shared/pipes';

interface WhatsAppOrder {
  number: string;
  total: number;
  url: string;
}

/**
 * Checkout: comanda se trimite pe WhatsApp (singura metodă de comandă, deocamdată).
 * Formularul strânge datele de livrare, apoi deschide WhatsApp cu mesajul comenzii precompletat.
 */
@Component({
    selector: 'app-checkout',
    template: `
    <div class="page-head"><div class="container"><h1>Finalizare comandă</h1>
      <ol class="crumbs" aria-label="Breadcrumb"><li><a routerLink="/">Acasă</a></li><li><a routerLink="/cos">Coș</a></li><li aria-current="page">Finalizare</li></ol></div></div>

    <div class="container section-sm">
      <p class="wa-note" role="note"><app-icon name="chat" size="20"></app-icon>
        <span><strong>Comanda se trimite pe WhatsApp, la {{ phone }}.</strong> Completează datele de livrare și apasă butonul de mai jos:
        se deschide WhatsApp cu comanda deja scrisă, tu doar apeși „Trimite”. Îți confirmăm acolo comanda și detaliile de livrare și plată.</span></p>

      <div class="done" *ngIf="order; else form" role="status">
        <app-icon name="check" size="48"></app-icon>
        <h2>Comanda {{ order.number }} este pregătită în WhatsApp.</h2>
        <p>Total: <strong>{{ order.total | lei }}</strong>. Comanda ajunge la noi doar după ce apeși „Trimite” în WhatsApp.</p>
        <a class="btn btn-wa" [href]="order.url" target="_blank" rel="noopener"><app-icon name="chat" size="18"></app-icon> Deschide din nou WhatsApp</a>
        <a class="link-btn" routerLink="/magazin">Continuă cumpărăturile</a>
      </div>

      <ng-template #form>
        <ng-container *ngIf="cart.lines$ | async as lines">
          <div class="empty" *ngIf="!lines.length"><p>Coșul tău este gol.</p><a class="btn" routerLink="/magazin">Mergi la magazin</a></div>
          <form class="grid" *ngIf="lines.length" [formGroup]="f" (ngSubmit)="place(lines)" novalidate>
            <fieldset>
              <legend>Date de livrare</legend>
              <div class="two">
                <label class="field"><span>Nume complet *</span>
                  <input class="input" formControlName="name" autocomplete="name" [class.invalid]="bad('name')" [attr.aria-invalid]="bad('name')" />
                  <small class="err" *ngIf="bad('name')">Completează numele.</small></label>
                <label class="field"><span>Telefon *</span>
                  <input class="input" formControlName="phone" type="tel" autocomplete="tel" [class.invalid]="bad('phone')" [attr.aria-invalid]="bad('phone')" />
                  <small class="err" *ngIf="bad('phone')">Introdu un număr de telefon valid (10 cifre).</small></label>
              </div>
              <label class="field"><span>Adresă *</span>
                <input class="input" formControlName="address" autocomplete="street-address" [class.invalid]="bad('address')" [attr.aria-invalid]="bad('address')" />
                <small class="err" *ngIf="bad('address')">Completează adresa.</small></label>
              <div class="three">
                <label class="field"><span>Localitate *</span>
                  <input class="input" formControlName="city" autocomplete="address-level2" [class.invalid]="bad('city')" [attr.aria-invalid]="bad('city')" />
                  <small class="err" *ngIf="bad('city')">Completează localitatea.</small></label>
                <label class="field"><span>Județ *</span>
                  <input class="input" formControlName="county" autocomplete="address-level1" [class.invalid]="bad('county')" [attr.aria-invalid]="bad('county')" />
                  <small class="err" *ngIf="bad('county')">Completează județul.</small></label>
                <label class="field"><span>Cod poștal</span>
                  <input class="input" formControlName="zip" inputmode="numeric" autocomplete="postal-code" /></label>
              </div>
              <label class="field"><span>Observații <span class="hint">(opțional)</span></span>
                <textarea class="input" formControlName="notes" rows="3"></textarea></label>
            </fieldset>

            <aside class="summary" aria-label="Sumar comandă">
              <h2>Comanda ta</h2>
              <ul>
                <li *ngFor="let l of lines"><span>{{ l.product.name }} <small>({{ l.variant.colorName }}) × {{ l.qty }}</small></span><span>{{ l.lineTotal | lei }}</span></li>
              </ul>
              <ng-container *ngIf="cart.subtotal$ | async as sub">
                <p><span>Subtotal</span><span>{{ sub | lei }}</span></p>
                <p><span>Livrare</span><span>{{ cart.shippingFor(sub) ? (cart.shippingFor(sub) | lei) : 'Gratuită' }}</span></p>
                <p class="sum"><span>Total</span><strong class="price">{{ sub + cart.shippingFor(sub) | lei }}</strong></p>
              </ng-container>
              <p class="how"><span>Metodă de comandă</span><strong>WhatsApp</strong></p>
              <label class="check terms"><input type="checkbox" formControlName="terms" [attr.aria-invalid]="bad('terms')" /> Am citit și accept <a routerLink="/termeni-si-conditii" target="_blank">Termenii și condițiile</a> și <a routerLink="/politica-de-confidentialitate" target="_blank">Politica de confidențialitate</a> *</label>
              <small class="err" *ngIf="bad('terms')">Trebuie să accepți condițiile.</small>
              <button type="submit" class="btn btn-block btn-wa"><app-icon name="chat" size="18"></app-icon> Trimite comanda pe WhatsApp</button>
            </aside>
          </form>
        </ng-container>
      </ng-template>
    </div>`,
    styles: [`
    .grid { display: grid; grid-template-columns: 1fr 380px; gap: 40px; align-items: start; }
    fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
    legend { font: 600 18px var(--font-head); text-transform: uppercase; margin-bottom: 18px; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
    .three { display: grid; grid-template-columns: 1fr 1fr 140px; gap: 0 16px; }
    .err { color: var(--c-sale); font-size: 13px; display: block; margin-top: 4px; }
    .wa-note { display: flex; gap: 10px; align-items: flex-start; background: #e9f8ef; border: 1px solid #b6e3c6; color: #1d5a35;
      padding: 12px 14px; font-size: 14px; margin-bottom: 24px; }
    .wa-note app-icon { color: #25a35a; margin-top: 1px; }
    .summary { background: var(--c-cream); padding: 26px; }
    .summary h2 { font-size: 17px; text-transform: uppercase; }
    .summary li, .summary p { display: flex; justify-content: space-between; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--c-line); font-size: 14px; margin: 0; }
    .summary small { color: var(--c-muted); }
    .summary .sum { font-size: 18px; font-weight: 700; border: 0; }
    .summary .how { border-top: 1px solid var(--c-line); border-bottom: 0; }
    .terms { margin: 10px 0 4px; } .btn { margin-top: 14px; gap: 8px; }
    .done, .empty { text-align: center; padding: 40px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .done app-icon { color: var(--c-olive); }
    .done .btn app-icon { color: inherit; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .two, .three { grid-template-columns: 1fr; } }
  `],
    standalone: false
})
export class CheckoutComponent {
  readonly phone = PHONE_DISPLAY;
  order?: WhatsAppOrder;
  private readonly user = this.account.user$.value;
  readonly f = this.fb.nonNullable.group({
      name: [this.user?.name ?? '', Validators.required],
      phone: ['', [Validators.required, Validators.pattern(/^(\+?40|0)\s?\d{3}\s?\d{3}\s?\d{3}$/)]],
      address: ['', Validators.required],
      city: ['', Validators.required],
      county: ['', Validators.required],
      zip: [''],
      notes: [''],
      terms: [false, Validators.requiredTrue],
  });

  constructor(private fb: FormBuilder, public cart: CartService, private storage: StorageService, private account: AccountService, private analytics: AnalyticsService) {}

  bad(name: string): boolean {
    const c = this.f.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  place(lines: CartLine[]): void {
    if (this.f.invalid) {
      this.f.markAllAsTouched();
      setTimeout(() => document.querySelector<HTMLElement>('form [aria-invalid=true]')?.focus());
      return;
    }
    const sub = lines.reduce((s, l) => s + l.lineTotal, 0);
    const shipping = this.cart.shippingFor(sub);
    const number = 'BL-' + Date.now().toString().slice(-6);
    const url = whatsappUrl(this.message(number, lines, sub, shipping));

    // Deschis direct din click (gest al utilizatorului), ca să nu fie blocat ca pop-up.
    window.open(url, '_blank', 'noopener');
    new Set(lines.map(l => l.productId)).forEach(id => this.analytics.track(id, 'whatsapp'));

    const order: WhatsAppOrder = { number, total: sub + shipping, url };
    const orders = this.storage.get<unknown[]>('orders-whatsapp', []);
    this.storage.set('orders-whatsapp', [...orders, { number, total: order.total, lines: lines.map(({ productId, variantId, qty }) => ({ productId, variantId, qty })), date: new Date().toISOString() }]);
    this.cart.clear();
    this.order = order;
    window.scrollTo({ top: 0 });
  }

  /** Textul comenzii, precompletat în WhatsApp. */
  private message(number: string, lines: CartLine[], sub: number, shipping: number): string {
    const v = this.f.getRawValue();
    const items = lines.map(l => {
      const variant = l.product.variants.length > 1 ? ` (${l.variant.colorName})` : '';
      return `• ${l.product.name}${variant} × ${l.qty} – ${formatLei(l.lineTotal)}`;
    });
    const address = [v.address, v.city, `jud. ${v.county}`, v.zip].filter(Boolean).join(', ');
    return [
      `Bună ziua! Aș dori să plasez comanda ${number}:`,
      '',
      ...items,
      '',
      `Subtotal: ${formatLei(sub)}`,
      `Livrare: ${shipping ? formatLei(shipping) : 'gratuită'}`,
      `*Total: ${formatLei(sub + shipping)}*`,
      '',
      `Nume: ${v.name}`,
      `Telefon: ${v.phone}`,
      `Adresă: ${address}`,
      ...(v.notes.trim() ? [`Observații: ${v.notes.trim()}`] : []),
    ].join('\n');
  }
}

import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import type { Session } from '@supabase/supabase-js';
import { PRODUCT_EVENT_LABELS, ProductEventType } from '../../core/analytics.service';
import { PRODUCTS } from '../../core/demo-data';
import { SupabaseService } from '../../core/supabase.service';

type Period = 'today' | '7d' | '30d' | 'all';
type SortKey = 'name' | ProductEventType | 'total';

interface Row {
  id: string;
  name: string;
  slug?: string;
  image?: string;
  counts: Record<ProductEventType, number>;
  total: number;
}

const EVENT_TYPES: ProductEventType[] = ['click', 'view', 'add_to_cart', 'whatsapp'];

const emptyCounts = (): Record<ProductEventType, number> => ({ click: 0, view: 0, add_to_cart: 0, whatsapp: 0 });

/** Dashboard admin: câte click-uri, vizualizări, adăugări în coș și comenzi WhatsApp are fiecare produs. */
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, DecimalPipe, FormsModule, RouterLink],
  template: `
    <div class="page-head"><div class="container"><h1>Statistici produse</h1></div></div>

    <div class="container section-sm">
      <p class="notice" *ngIf="!supabase.configured">
        Supabase nu este configurat încă. Completează <code>supabaseUrl</code> și <code>supabaseAnonKey</code> în
        <code>src/environments/environment.ts</code> și <code>environment.prod.ts</code>, apoi rulează <code>supabase/schema.sql</code>.
      </p>

      <ng-container *ngIf="supabase.configured">
        <p *ngIf="checking" class="muted">Se încarcă…</p>

        <!-- Login -->
        <form *ngIf="!checking && !session" class="login" (ngSubmit)="signIn()" novalidate>
          <h2>Autentificare admin</h2>
          <label class="field"><span>E-mail</span>
            <input class="input" type="email" name="email" autocomplete="username" [(ngModel)]="email" required /></label>
          <label class="field"><span>Parolă</span>
            <input class="input" type="password" name="password" autocomplete="current-password" [(ngModel)]="password" required /></label>
          <p class="err" *ngIf="error" role="alert">{{ error }}</p>
          <button class="btn btn-block" type="submit" [disabled]="busy || !email || !password">{{ busy ? 'Se verifică…' : 'Intră în cont' }}</button>
        </form>

        <!-- Logat, dar fără drept de admin -->
        <div *ngIf="!checking && session && !isAdmin" class="notice">
          <p>Contul <strong>{{ session.user.email }}</strong> nu are acces de administrator.
            Adaugă-l în tabela <code>admins</code> (vezi ultima secțiune din <code>supabase/schema.sql</code>).</p>
          <button class="btn btn-outline btn-sm" type="button" (click)="signOut()">Ieși din cont</button>
        </div>

        <!-- Dashboard -->
        <ng-container *ngIf="!checking && session && isAdmin">
          <div class="toolbar">
            <div class="periods" role="group" aria-label="Perioadă">
              <button type="button" *ngFor="let p of periods" class="btn btn-sm" [class.btn-outline]="period !== p.key"
                [attr.aria-pressed]="period === p.key" (click)="setPeriod(p.key)">{{ p.label }}</button>
            </div>
            <div class="right">
              <span class="muted">{{ session.user.email }}</span>
              <button type="button" class="btn btn-outline btn-sm" (click)="load()" [disabled]="busy">{{ busy ? 'Se încarcă…' : 'Reîncarcă' }}</button>
              <button type="button" class="link-btn" (click)="signOut()">Ieși</button>
            </div>
          </div>

          <p class="err" *ngIf="error" role="alert">{{ error }}</p>

          <div class="table-wrap">
            <table>
              <caption class="sr-only">Statistici pe produs, perioada: {{ periodLabel }}</caption>
              <thead>
                <tr>
                  <th scope="col" [attr.aria-sort]="ariaSort('name')"><button type="button" (click)="sortBy('name')">Produs {{ arrow('name') }}</button></th>
                  <th scope="col" class="num" *ngFor="let t of types" [attr.aria-sort]="ariaSort(t)">
                    <button type="button" (click)="sortBy(t)">{{ labels[t] }} {{ arrow(t) }}</button></th>
                  <th scope="col" class="num" [attr.aria-sort]="ariaSort('total')"><button type="button" (click)="sortBy('total')">Total {{ arrow('total') }}</button></th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of sorted">
                  <th scope="row">
                    <span class="prod">
                      <img *ngIf="r.image" [src]="r.image" alt="" width="40" height="40" loading="lazy" />
                      <a *ngIf="r.slug; else plain" [routerLink]="['/produs', r.slug]">{{ r.name }}</a>
                      <ng-template #plain><span class="muted">{{ r.name }}</span></ng-template>
                    </span>
                  </th>
                  <td class="num" *ngFor="let t of types" [class.zero]="!r.counts[t]">{{ r.counts[t] | number }}</td>
                  <td class="num strong">{{ r.total | number }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  <td class="num" *ngFor="let t of types">{{ totals[t] | number }}</td>
                  <td class="num">{{ grandTotal | number }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p class="muted small">
            Click-uri = click pe produs (carduri, slider, căutare). Vizualizări = deschideri ale paginii produsului.
            Comenzi WhatsApp = comenzi trimise din checkout care conțin produsul.
          </p>
        </ng-container>
      </ng-container>
    </div>
  `,
  styles: [`
    .notice { background: var(--c-olive-soft); border-radius: var(--radius); padding: 16px 20px; }
    .notice p { margin: 0 0 10px; }
    .muted { color: var(--c-muted); }
    .small { font-size: 13px; margin-top: 14px; }
    .err { color: var(--c-sale); }
    code { font-size: .9em; background: var(--c-cream); padding: 1px 5px; border-radius: 4px; }
    .login { max-width: 380px; margin: 0 auto; }
    .login h2 { font-size: 20px; margin-bottom: 18px; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .periods { display: flex; flex-wrap: wrap; gap: 8px; }
    .right { display: flex; align-items: center; gap: 14px; font-size: 14px; }
    .table-wrap { overflow-x: auto; border: 1px solid var(--c-line); border-radius: var(--radius); }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 10px 14px; border-bottom: 1px solid var(--c-line); text-align: left; white-space: nowrap; }
    tbody th { font-weight: 500; white-space: normal; min-width: 220px; }
    thead th { background: var(--c-cream); }
    thead button { font: inherit; font-weight: 600; background: none; border: 0; padding: 0; cursor: pointer; color: inherit; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    td.zero { color: var(--c-grey); }
    .strong { font-weight: 700; }
    tfoot th, tfoot td { font-weight: 700; border-bottom: 0; background: var(--c-cream); }
    .prod { display: flex; align-items: center; gap: 10px; }
    .prod img { width: 40px; height: 40px; object-fit: cover; border-radius: 6px; flex: none; }
  `],
})
export class DashboardComponent implements OnInit {
  readonly types = EVENT_TYPES;
  readonly labels = PRODUCT_EVENT_LABELS;
  readonly periods: { key: Period; label: string }[] = [
    { key: 'today', label: 'Azi' },
    { key: '7d', label: '7 zile' },
    { key: '30d', label: '30 zile' },
    { key: 'all', label: 'Tot' },
  ];

  session: Session | null = null;
  isAdmin = false;
  checking = true;
  busy = false;
  error = '';
  email = '';
  password = '';

  period: Period = '30d';
  sortKey: SortKey = 'total';
  sortDesc = true;
  rows: Row[] = [];
  totals = emptyCounts();
  grandTotal = 0;

  constructor(public supabase: SupabaseService, private cdr: ChangeDetectorRef) {}

  async ngOnInit(): Promise<void> {
    const db = await this.supabase.client();
    if (!db) return;
    const { data } = await db.auth.getSession();
    await this.afterAuth(data.session);
  }

  get periodLabel(): string {
    return this.periods.find(p => p.key === this.period)?.label ?? '';
  }

  get sorted(): Row[] {
    const dir = this.sortDesc ? -1 : 1;
    const k = this.sortKey;
    return [...this.rows].sort((a, b) => {
      const d = k === 'name' ? a.name.localeCompare(b.name, 'ro') : k === 'total' ? a.total - b.total : a.counts[k] - b.counts[k];
      return d * dir || a.name.localeCompare(b.name, 'ro');
    });
  }

  async signIn(): Promise<void> {
    const db = await this.supabase.client();
    if (!db) return;
    this.busy = true;
    this.error = '';
    const { data, error } = await db.auth.signInWithPassword({ email: this.email.trim(), password: this.password });
    this.busy = false;
    if (error) {
      this.error = error.message === 'Invalid login credentials' ? 'E-mail sau parolă greșită.' : error.message;
      this.cdr.detectChanges();
      return;
    }
    this.password = '';
    await this.afterAuth(data.session);
  }

  async signOut(): Promise<void> {
    await (await this.supabase.client())?.auth.signOut();
    this.session = null;
    this.isAdmin = false;
    this.rows = [];
    this.cdr.detectChanges();
  }

  setPeriod(p: Period): void {
    this.period = p;
    this.load();
  }

  sortBy(k: SortKey): void {
    if (this.sortKey === k) this.sortDesc = !this.sortDesc;
    else {
      this.sortKey = k;
      this.sortDesc = k !== 'name';
    }
  }

  arrow(k: SortKey): string {
    return this.sortKey === k ? (this.sortDesc ? '↓' : '↑') : '';
  }

  ariaSort(k: SortKey): string | null {
    return this.sortKey === k ? (this.sortDesc ? 'descending' : 'ascending') : null;
  }

  async load(): Promise<void> {
    const db = await this.supabase.client();
    if (!db) return;
    this.busy = true;
    this.error = '';
    this.cdr.detectChanges();

    const { data, error } = await db.rpc('product_event_counts', { since: this.since() });
    this.busy = false;
    if (error) {
      this.error = 'Nu am putut încărca statisticile: ' + error.message;
      this.cdr.detectChanges();
      return;
    }

    // Toate produsele din catalog apar, și cele cu 0; id-urile necunoscute (produse șterse) apar separat.
    const byId = new Map<string, Row>();
    for (const p of PRODUCTS) {
      byId.set(p.id, { id: p.id, name: p.name, slug: p.slug, image: p.variants[0]?.images[0], counts: emptyCounts(), total: 0 });
    }
    for (const r of (data ?? []) as { product_id: string; event_type: ProductEventType; total: number }[]) {
      if (!EVENT_TYPES.includes(r.event_type)) continue;
      let row = byId.get(r.product_id);
      if (!row) byId.set(r.product_id, (row = { id: r.product_id, name: `Produs șters (${r.product_id})`, counts: emptyCounts(), total: 0 }));
      const n = Number(r.total) || 0;
      row.counts[r.event_type] += n;
      row.total += n;
    }

    this.rows = [...byId.values()];
    this.totals = emptyCounts();
    for (const row of this.rows) for (const t of EVENT_TYPES) this.totals[t] += row.counts[t];
    this.grandTotal = this.rows.reduce((s, r) => s + r.total, 0);
    this.cdr.detectChanges();
  }

  private async afterAuth(session: Session | null): Promise<void> {
    this.session = session;
    this.isAdmin = false;
    if (session) {
      const { data } = await (await this.supabase.client())!.rpc('is_admin');
      this.isAdmin = data === true;
    }
    this.checking = false;
    this.cdr.detectChanges();
    if (this.isAdmin) await this.load();
  }

  private since(): string | null {
    const d = new Date();
    switch (this.period) {
      case 'today':
        d.setHours(0, 0, 0, 0);
        return d.toISOString();
      case '7d':
        return new Date(d.getTime() - 7 * 864e5).toISOString();
      case '30d':
        return new Date(d.getTime() - 30 * 864e5).toISOString();
      default:
        return null;
    }
  }
}

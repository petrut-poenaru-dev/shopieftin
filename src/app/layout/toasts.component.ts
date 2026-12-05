import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Toast, UiService } from '../core/ui.service';

@Component({
    selector: 'app-toasts',
    template: `
    <div class="toasts" role="status" aria-live="polite">
      <div class="toast" *ngFor="let t of ui.toasts$ | async; trackBy: track">
        <span>{{ t.text }}</span>
        <button type="button" class="link" *ngIf="t.link" (click)="go(t)">{{ t.link.label }}</button>
        <button type="button" class="x" (click)="ui.dismiss(t.id)" aria-label="Închide notificarea"><app-icon name="close" size="14"></app-icon></button>
      </div>
    </div>`,
    styles: [`
    .toasts { position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 500; display: flex; flex-direction: column; gap: 8px;
      width: min(440px, calc(100vw - 24px)); pointer-events: none; }
    .toast { pointer-events: auto; display: flex; align-items: center; gap: 12px; background: var(--c-text); color: #fff; padding: 12px 14px 12px 18px;
      font-size: 14px; box-shadow: var(--shadow); animation: up .2s ease; }
    .toast span { flex: 1; }
    .link { background: none; border: 0; color: #d6e09e; font-weight: 700; text-decoration: underline; padding: 0; white-space: nowrap; }
    .x { background: none; border: 0; color: #fff; opacity: .7; padding: 4px; display: grid; }
    @keyframes up { from { opacity: 0; transform: translateY(10px); } }
  `],
    standalone: false
})
export class ToastsComponent {
  constructor(public ui: UiService, private router: Router) {}

  track = (_: number, t: Toast) => t.id;

  go(t: Toast): void {
    this.ui.dismiss(t.id);
    if (t.link?.action === 'cart') this.ui.openCart();
    else if (t.link?.action === 'wishlist') this.router.navigate(['/favorite']);
    else if (t.link?.action === 'compare') this.router.navigate(['/comparatie']);
  }
}

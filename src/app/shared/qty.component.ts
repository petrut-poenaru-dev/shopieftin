import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-qty',
    template: `
    <div class="qty" [class.sm]="small" role="group" [attr.aria-label]="'Cantitate' + (label ? ' pentru ' + label : '')">
      <button type="button" (click)="set(value - 1)" [disabled]="value <= min" aria-label="Scade cantitatea">
        <app-icon name="minus" size="14"></app-icon>
      </button>
      <input type="number" inputmode="numeric" [min]="min" [max]="max" [value]="value"
        [attr.aria-label]="'Cantitate' + (label ? ' ' + label : '')"
        (change)="set($any($event.target).valueAsNumber)" (keydown.enter)="$any($event.target).blur()" />
      <button type="button" (click)="set(value + 1)" [disabled]="value >= max" aria-label="Crește cantitatea">
        <app-icon name="plus" size="14"></app-icon>
      </button>
    </div>`,
    styles: [`
    .qty { display: inline-flex; border: 1px solid var(--c-line); height: 44px; background: #fff; }
    .qty.sm { height: 34px; }
    button { width: 36px; border: 0; background: transparent; display: grid; place-items: center; }
    button:hover:not(:disabled) { color: var(--c-olive); }
    button:disabled { color: var(--c-grey); cursor: not-allowed; }
    .sm button { width: 30px; }
    input { width: 44px; border: 0; text-align: center; -moz-appearance: textfield; font-weight: 600; }
    input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    input:focus { outline: none; } .qty:focus-within { border-color: var(--c-text); }
  `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class QtyComponent {
  @Input() value = 1;
  @Input() min = 1;
  @Input() max = 99;
  @Input() small = false;
  @Input() label = '';
  @Output() valueChange = new EventEmitter<number>();

  set(n: number): void {
    const v = Math.min(this.max, Math.max(this.min, Math.floor(isNaN(n) ? this.min : n)));
    this.value = v;
    this.valueChange.emit(v);
  }
}

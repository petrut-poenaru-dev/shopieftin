import { AfterViewInit, Directive, ElementRef, EventEmitter, HostListener, OnDestroy, Output } from '@angular/core';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Open overlays, most recent last – only the top one reacts to keys. */
const stack: TrapFocusDirective[] = [];

/**
 * For dialogs/drawers: moves focus inside on open, keeps Tab cycling inside,
 * emits `escape` on Escape (even if focus was lost to <body>, e.g. after a
 * button became disabled), locks page scroll and restores focus on close.
 */
@Directive({
    selector: '[appTrapFocus]',
    standalone: false
})
export class TrapFocusDirective implements AfterViewInit, OnDestroy {
  @Output() escape = new EventEmitter<void>();
  private previouslyFocused: HTMLElement | null = null;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.previouslyFocused = document.activeElement as HTMLElement | null;
    if (stack.push(this) === 1) document.body.classList.add('no-scroll');
    setTimeout(() => {
      const root = this.el.nativeElement;
      const target = root.querySelector<HTMLElement>('[autofocus],[data-autofocus]') ?? this.focusables()[0] ?? root;
      target.focus();
    });
  }

  ngOnDestroy(): void {
    const i = stack.indexOf(this);
    if (i >= 0) stack.splice(i, 1);
    if (!stack.length) document.body.classList.remove('no-scroll');
    const prev = this.previouslyFocused;
    // Restore focus only if it isn't already somewhere meaningful (e.g. a page we navigated to).
    if (prev && document.contains(prev)) setTimeout(() => prev.focus());
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    if (stack[stack.length - 1] !== this) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.escape.emit();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = this.focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    const inside = !!active && this.el.nativeElement.contains(active);
    if (!inside) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  private focusables(): HTMLElement[] {
    return Array.from(this.el.nativeElement.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(x => x.offsetParent !== null);
  }
}

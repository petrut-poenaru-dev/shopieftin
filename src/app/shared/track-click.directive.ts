import { Directive, HostListener, Input } from '@angular/core';
import { AnalyticsService } from '../core/analytics.service';

/** Pune pe un link spre produs: `<a [appTrackClick]="product.id" ...>` numără un click pentru acel produs. */
@Directive({
  selector: '[appTrackClick]',
  standalone: false,
})
export class TrackClickDirective {
  @Input('appTrackClick') productId = '';

  constructor(private analytics: AnalyticsService) {}

  @HostListener('click')
  onClick(): void {
    this.analytics.track(this.productId, 'click');
  }
}

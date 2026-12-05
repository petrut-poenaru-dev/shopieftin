import { Component } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';
import { UiService } from './core/ui.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent {
  title = 'frontend';

  constructor(router: Router, ui: UiService) {
    // Close overlays whenever the user navigates.
    router.events.pipe(filter(e => e instanceof NavigationStart)).subscribe(() => {
      ui.closeQuickView();
      ui.closeMenu();
      ui.closeCart();
    });
  }
}

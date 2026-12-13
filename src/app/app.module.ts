import { registerLocaleData } from '@angular/common';
import localeRo from '@angular/common/locales/ro';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CartDrawerComponent } from './layout/cart-drawer.component';
import { FooterComponent } from './layout/footer.component';
import { HeaderComponent } from './layout/header/header.component';
import { MobileMenuComponent } from './layout/mobile-menu.component';
import { SearchBoxComponent } from './layout/search-box/search-box.component';
import { ToastsComponent } from './layout/toasts.component';
import { CartPageComponent } from './pages/cart-page.component';
import { CatalogComponent } from './pages/catalog/catalog.component';
import { CheckoutComponent } from './pages/checkout.component';
import { HeroSliderComponent } from './pages/home/hero-slider.component';
import { HomeComponent } from './pages/home/home.component';
import { AccountComponent, ArticleComponent, ArticlesComponent, InfoPageComponent, NotFoundComponent } from './pages/info.components';
import { LegalPageComponent } from './pages/legal.component';
import { CompareComponent, WishlistComponent } from './pages/lists.component';
import { ProductComponent } from './pages/product/product.component';
import { GalleryComponent } from './shared/gallery.component';
import { IconComponent } from './shared/icon.component';
import { LeiPipe, PhotoPipe } from './shared/pipes';
import { ProductBuyComponent } from './shared/product-buy/product-buy.component';
import { ProductCardComponent } from './shared/product-card/product-card.component';
import { QtyComponent } from './shared/qty.component';
import { QuickViewComponent } from './shared/quick-view.component';
import { TrackClickDirective } from './shared/track-click.directive';
import { TrapFocusDirective } from './shared/trap-focus.directive';

registerLocaleData(localeRo);

@NgModule({
  declarations: [
    AppComponent,
    // shared
    IconComponent, LeiPipe, PhotoPipe, TrapFocusDirective, TrackClickDirective, QtyComponent, ProductCardComponent, ProductBuyComponent,
    GalleryComponent, QuickViewComponent,
    // layout
    HeaderComponent, SearchBoxComponent, MobileMenuComponent, CartDrawerComponent, FooterComponent, ToastsComponent,
    // pages
    HomeComponent, HeroSliderComponent, CatalogComponent, ProductComponent, WishlistComponent, CompareComponent,
    CartPageComponent, CheckoutComponent, InfoPageComponent, AccountComponent, ArticlesComponent, ArticleComponent, NotFoundComponent, LegalPageComponent,
  ],
  imports: [BrowserModule, FormsModule, ReactiveFormsModule, AppRoutingModule],
  providers: [{ provide: LOCALE_ID, useValue: 'ro' }],
  bootstrap: [AppComponent],
})
export class AppModule {}

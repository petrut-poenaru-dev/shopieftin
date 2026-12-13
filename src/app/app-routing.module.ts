import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CartPageComponent } from './pages/cart-page.component';
import { CatalogComponent } from './pages/catalog/catalog.component';
import { CheckoutComponent } from './pages/checkout.component';
import { HomeComponent } from './pages/home/home.component';
import { AccountComponent, ArticleComponent, ArticlesComponent, InfoPageComponent, NotFoundComponent } from './pages/info.components';
import { LegalPageComponent } from './pages/legal.component';
import { CompareComponent, WishlistComponent } from './pages/lists.component';
import { ProductComponent } from './pages/product/product.component';

const routes: Routes = [
  { path: '', component: HomeComponent, title: 'ShopIeftin – produse utile la prețuri mici' },
  { path: 'magazin', component: CatalogComponent, title: 'Magazin – ShopIeftin' },
  { path: 'produs/:slug', component: ProductComponent },
  { path: 'favorite', component: WishlistComponent, title: 'Favorite – ShopIeftin' },
  { path: 'comparatie', component: CompareComponent, title: 'Comparație – ShopIeftin' },
  { path: 'cos', component: CartPageComponent, title: 'Coș – ShopIeftin' },
  { path: 'checkout', component: CheckoutComponent, title: 'Finalizare comandă – ShopIeftin' },
  { path: 'cont', component: AccountComponent, title: 'Contul meu – ShopIeftin' },
  { path: 'inspiratie', component: ArticlesComponent, title: 'Sfaturi – ShopIeftin' },
  { path: 'inspiratie/:slug', component: ArticleComponent, title: 'Sfaturi – ShopIeftin' },
  { path: 'contact', component: InfoPageComponent, data: { page: 'contact' }, title: 'Contact – ShopIeftin' },
  { path: 'livrare', component: InfoPageComponent, data: { page: 'livrare' }, title: 'Livrare – ShopIeftin' },
  { path: 'retur', component: InfoPageComponent, data: { page: 'retur' }, title: 'Retur – ShopIeftin' },
  { path: 'termeni-si-conditii', component: LegalPageComponent, data: { page: 'termeni' }, title: 'Termeni și condiții – ShopIeftin' },
  { path: 'politica-de-confidentialitate', component: LegalPageComponent, data: { page: 'confidentialitate' }, title: 'Politica de confidențialitate – ShopIeftin' },
  { path: 'formular-retragere', component: LegalPageComponent, data: { page: 'retragere' }, title: 'Formular de retragere – ShopIeftin' },
  { path: 'admin', loadComponent: () => import('./pages/admin/dashboard.component').then(m => m.DashboardComponent), title: 'Statistici – ShopIeftin' },
  { path: '**', component: NotFoundComponent, title: 'Pagina nu există – ShopIeftin' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}

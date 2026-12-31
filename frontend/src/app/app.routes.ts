import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { ProductCatalog } from './components/product-catalog/product-catalog';
import { About } from './components/about/about';
import { Managers } from './components/managers/managers';

export const routes: Routes = [
  { path: '', component: Home, pathMatch: 'full' },
  { path: 'catalog', component: ProductCatalog },
  { path: 'about', component: About },
  { path: 'managers', component: Managers },
  { path: '**', redirectTo: '' },
];

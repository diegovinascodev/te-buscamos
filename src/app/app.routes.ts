import { Routes } from '@angular/router';
import { MakerPage } from './pages/maker-page';

export const routes: Routes = [
  { path: '', component: MakerPage, title: 'Te buscamos' },
  { path: 'aparecio', loadComponent: () => import('./pages/found-page').then((m) => m.FoundPage), title: 'Te buscamos' },
  { path: '**', redirectTo: '' },
];

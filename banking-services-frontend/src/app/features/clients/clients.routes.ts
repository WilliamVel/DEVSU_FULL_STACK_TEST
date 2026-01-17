import { Routes } from '@angular/router';

export const CLIENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/client-list/client-list.component').then(m => m.ClientListComponent)
  },
  {
    path: 'create',
    loadComponent: () => import('./pages/client-form/client-form.component').then(m => m.ClientFormComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./pages/client-form/client-form.component').then(m => m.ClientFormComponent)
  }
];

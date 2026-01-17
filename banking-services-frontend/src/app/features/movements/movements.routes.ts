import { Routes } from '@angular/router';

export const MOVEMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/movement-list/movement-list.component').then(m => m.MovementListComponent)
  },
  {
    path: 'create',
    loadComponent: () => import('./pages/movement-form/movement-form.component').then(m => m.MovementFormComponent)
  }
];

import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/report-view/report-view.component').then(m => m.ReportViewComponent)
  }
];

import { Routes } from '@angular/router';
import AuthComponent from './shared/auth/auth';

import { authCanMatch } from './shared/auth/auth.guard';
import { LayoutComponent } from './layout/layout';

export const appRoutes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'login', component: AuthComponent },
      {
        path: 'tasks',
        canMatch: [authCanMatch],
        loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
      },
      {
        path: 'dashboard',
        canMatch: [authCanMatch],
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: 'tasks' },
      { path: '**', redirectTo: 'tasks' },
    ],
  },
];

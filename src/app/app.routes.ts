import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout';
import { DashboardComponent } from './features/dashboard/dashboard';

export const appRoutes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'tasks',
        loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
      },

      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      { path: '', pathMatch: 'full', redirectTo: 'tasks' },
      { path: '**', redirectTo: 'tasks' },
    ],
  },
];

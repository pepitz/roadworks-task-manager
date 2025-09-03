import { Routes } from '@angular/router';
import { TaskShellComponent } from './pages/task-shell/task-shell';
import { TaskListComponent } from './pages/task-list/task-list';
import { TaskFormComponent } from './pages/task-form/task-form';
import { provideState, provideStore } from '@ngrx/store';
import { TASKS_FEATURE_KEY, TasksEffects, tasksFeature } from './data-access/state';
import { provideEffects } from '@ngrx/effects';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    component: TaskShellComponent,

    providers: [provideState(tasksFeature), provideEffects(TasksEffects)],

    children: [
      { path: '', pathMatch: 'full', component: TaskListComponent },
      { path: 'new', component: TaskFormComponent },
      { path: ':id/edit', component: TaskFormComponent },
    ],
  },
];

import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { TaskListComponent } from './ui/task-list/task-list';
import { TasksEffects } from './data-access/state/task.effects';
import { tasksFeature } from './data-access/state/task.reducer';

const routes: Routes = [
  {
    path: '',
    component: TaskListComponent,
    providers: [provideState(tasksFeature), provideEffects(TasksEffects)],
  },
];

export default routes;

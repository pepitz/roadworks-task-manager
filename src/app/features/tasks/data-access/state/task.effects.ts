import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { TaskService } from '../../../../services/task.service';
import { TasksActions } from './task.actions';

@Injectable()
export class TasksEffects {
  private readonly actions$ = inject(Actions);
  private readonly service = inject(TaskService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.load),
      switchMap(() =>
        this.service.getTasks().pipe(
          map((tasks) => TasksActions.loadSuccess({ tasks })),
          catchError(() => of(TasksActions.loadFailure({ error: 'Failed to load tasks' })))
        )
      )
    )
  );

  add$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.add),
      switchMap(({ task }) =>
        this.service.addTask(task).pipe(
          map((created) => TasksActions.addSuccess({ task: created })),
          catchError(() => of(TasksActions.addFailure({ error: 'Failed to add task' })))
        )
      )
    )
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.update),
      switchMap(({ task }) =>
        this.service.updateTask(task).pipe(
          map((updated) => TasksActions.updateSuccess({ task: updated })),
          catchError(() => of(TasksActions.updateFailure({ error: 'Failed to update task' })))
        )
      )
    )
  );

  delete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.delete),
      switchMap(({ id }) =>
        this.service.deleteTask(id).pipe(
          map(() => TasksActions.deleteSuccess({ id })),
          catchError(() => of(TasksActions.deleteFailure({ error: 'Failed to delete task' })))
        )
      )
    )
  );
}

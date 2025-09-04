import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Task } from '../../../../models/task.model';

export const TasksActions = createActionGroup({
  source: 'Tasks',
  events: {
    Load: emptyProps(),
    'Load Success': props<{ tasks: Task[] }>(),
    'Load Failure': props<{ error: string }>(),

    Add: props<{ task: Omit<Task, 'id'> }>(),
    'Add Success': props<{ task: Task }>(),
    'Add Failure': props<{ error: string }>(),

    Update: props<{ task: Task }>(),
    'Update Success': props<{ task: Task }>(),
    'Update Failure': props<{ error: string }>(),

    Delete: props<{ id: number }>(),
    'Delete Success': props<{ id: number }>(),
    'Delete Failure': props<{ error: string }>(),

    ResetAll: emptyProps(),
  },
});

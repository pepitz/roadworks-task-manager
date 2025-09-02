import { createFeature, createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Task } from '../../../../models/task.model';
import { TasksActions } from './task.actions';

export const TASKS_FEATURE_KEY = 'tasks';

export interface TasksState extends EntityState<Task> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

const adapter = createEntityAdapter<Task>({
  selectId: (t) => t.id,
  sortComparer: (a, b) => a.dueDate.localeCompare(b.dueDate),
});

const initialState: TasksState = adapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
});

const reducer = createReducer(
  initialState,

  on(TasksActions.load, (state) => ({ ...state, loading: true, error: null })),
  on(TasksActions.loadSuccess, (state, { tasks }) =>
    adapter.setAll(tasks, { ...state, loading: false, loaded: true })
  ),
  on(TasksActions.loadFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(TasksActions.add, (state) => ({ ...state, loading: true, error: null })),
  on(TasksActions.addSuccess, (state, { task }) =>
    adapter.addOne(task, { ...state, loading: false, loaded: true })
  ),
  on(TasksActions.addFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(TasksActions.update, (state) => ({ ...state, loading: true, error: null })),
  on(TasksActions.updateSuccess, (state, { task }) =>
    adapter.upsertOne(task, { ...state, loading: false, loaded: true })
  ),
  on(TasksActions.updateFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(TasksActions.delete, (state) => ({ ...state, loading: true, error: null })),
  on(TasksActions.deleteSuccess, (state, { id }) =>
    adapter.removeOne(id, { ...state, loading: false, loaded: true })
  ),
  on(TasksActions.deleteFailure, (state, { error }) => ({ ...state, loading: false, error }))
);

export const tasksFeature = createFeature({
  name: TASKS_FEATURE_KEY,
  reducer,
});

const baseSelectors = adapter.getSelectors(tasksFeature.selectTasksState);

export const {
  selectTasksState,
  selectLoading: selectTasksLoading,
  selectLoaded: selectTasksLoaded,
  selectError: selectTasksError,
} = tasksFeature;

export const {
  selectAll: selectAllTasks,
  selectEntities: selectTaskEntities,
  selectIds: selectTaskIds,
  selectTotal: selectTasksTotal,
} = baseSelectors;

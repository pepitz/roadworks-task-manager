import type { MockStore } from '@ngrx/store/testing';
import { By } from '@angular/platform-browser';
import type { DebugElement } from '@angular/core';

import { Task } from '../app/models/task.model';
import { TaskStatus } from '../app/models/task-status.enum';
import { TaskPriority } from '../app/models/task-priority.enum';
import { TaskCategory } from '../app/models/task-category.enum';
import {
  tasksFeature,
  selectAllTasks,
  selectTasksLoading,
  selectTasksLoaded,
  selectTasksError,
  selectTotalTasks,
  selectOverdueCount,
  selectDueTodayCount,
} from '../app/features/tasks/data-access/state/task.reducer';

export function taskFactory(overrides: Partial<Task> = {}): Task {
  const base: Task = {
    id: 1,
    title: 'Sample Task',
    description: 'Sample description',
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    category: TaskCategory.Inspection,
    dueDate: '2025-09-05',
  };
  return { ...base, ...overrides };
}

export function tasksFactory(count = 3, preset: Partial<Task> = {}): Task[] {
  return Array.from({ length: count }, (_, i) =>
    taskFactory({ id: i + 1, title: `Task #${i + 1}`, ...preset })
  );
}

export const DEMO_TASKS: Task[] = [
  taskFactory({
    id: 1001,
    title: 'Cold milling km 14–17',
    description: 'Mill existing asphalt to specified depth',
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    category: TaskCategory.Paving,
    dueDate: '2025-09-12',
  }),
  taskFactory({
    id: 1002,
    title: 'Scaffolding inspection',
    description: 'Weekly inspection by QA',
    status: TaskStatus.InProgress,
    priority: TaskPriority.High,
    category: TaskCategory.Inspection,
    dueDate: '2025-09-18',
  }),
  taskFactory({
    id: 1003,
    title: 'Drainage trench',
    description: 'Excavate and shore trench',
    status: TaskStatus.Completed,
    priority: TaskPriority.Low,
    category: TaskCategory.Drainage,
    dueDate: '2025-09-25',
  }),
];

export function seedTasksInitialState() {
  return tasksFeature.reducer(undefined, { type: '@@init' } as any);
}

export function overrideTaskSelectors(store: MockStore) {
  const all = store.overrideSelector(selectAllTasks as any, []);
  const loading = store.overrideSelector(selectTasksLoading as any, false);
  const loaded = store.overrideSelector(selectTasksLoaded as any, false);
  const error = store.overrideSelector(selectTasksError as any, null);
  const total = store.overrideSelector(selectTotalTasks as any, 0);
  const overdue = store.overrideSelector(selectOverdueCount as any, 0);
  const dueToday = store.overrideSelector(selectDueTodayCount as any, 0);

  return {
    all,
    loading,
    loaded,
    error,
    total,
    overdue,
    dueToday,
    setAll(tasks: Task[]) {
      all.setResult(tasks);
    },
    setLoading(v: boolean) {
      loading.setResult(v);
    },
    setLoaded(v: boolean) {
      loaded.setResult(v);
    },
    setError(v: string | null) {
      error.setResult(v);
    },
    setTotal(v: number) {
      total.setResult(v);
    },
    setOverdue(v: number) {
      overdue.setResult(v);
    },
    setDueToday(v: number) {
      dueToday.setResult(v);
    },
    refresh() {
      store.refreshState();
    },
  };
}

export function countByDirective(fixture: { debugElement: DebugElement }, directive: any): number {
  return fixture.debugElement.queryAll(By.directive(directive)).length;
}

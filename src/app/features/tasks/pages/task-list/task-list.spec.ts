import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';

import { TaskListComponent } from './task-list';
import { TaskCardComponent } from '../../ui/task-card/task-card';
import { tasksFeature } from '../../data-access/state/task.reducer';
import {
  selectAllTasks,
  selectTasksError,
  selectTasksLoaded,
  selectTasksLoading,
} from '../../data-access/state/task.reducer';
import { TasksActions } from '../../data-access/state';
import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TaskPriority } from '../../../../models/task-priority.enum';
import { TaskCategory } from '../../../../models/task-category.enum';

describe('TaskListComponent (overrideSelector + count cards)', () => {
  let store: MockStore;

  const initTasksState = tasksFeature.reducer(undefined, { type: '@@init' } as any);

  let allMock: { setResult(v: Task[]): void };
  let loadingMock: { setResult(v: boolean): void };
  let loadedMock: { setResult(v: boolean): void };
  let errorMock: { setResult(v: string | null): void };

  const makeTask = (o: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Sample',
    description: '',
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    category: TaskCategory.Inspection,
    dueDate: '2025-09-05',
    ...o,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideMockStore({ initialState: { [tasksFeature.name]: initTasksState } }),
        provideRouter([]),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);

    allMock = store.overrideSelector(selectAllTasks as any, []);
    loadingMock = store.overrideSelector(selectTasksLoading as any, false);
    loadedMock = store.overrideSelector(selectTasksLoaded as any, false);
    errorMock = store.overrideSelector(selectTasksError as any, null);

    store.refreshState();
  });

  it('dispatches TasksActions.load() on init and renders N TaskCard components', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(TasksActions.load());

    const tasks: Task[] = [
      makeTask({ id: 1001, title: 'Cold milling km 14–17' }),
      makeTask({ id: 1002, title: 'Binder course laying' }),
      makeTask({ id: 1003, title: 'Scaffolding inspection' }),
    ];
    allMock.setResult(tasks);
    loadedMock.setResult(true);
    loadingMock.setResult(false);
    errorMock.setResult(null);

    store.refreshState();
    fixture.detectChanges();

    const cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(3);
  });
});

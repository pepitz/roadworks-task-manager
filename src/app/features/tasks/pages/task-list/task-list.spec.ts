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

describe('TaskListComponent (load + filters)', () => {
  let store: MockStore;

  const initTasksState = tasksFeature.reducer(undefined, { type: '@@init' } as any);

  let allMock: { setResult(v: Task[]): void };
  let loadingMock: { setResult(v: boolean): void };
  let loadedMock: { setResult(v: boolean): void };
  let errorMock: { setResult(v: string | null): void };

  const t = (o: Partial<Task>): Task =>
    ({
      id: 0,
      title: '',
      description: '',
      status: TaskStatus.Todo,
      priority: TaskPriority.Medium,
      category: TaskCategory.Inspection,
      dueDate: '2025-09-20',
      ...o,
    } as Task);

  const DATA: Task[] = [
    t({
      id: 1001,
      title: 'Cold milling km 14–17',
      description: 'Mill existing asphalt to specified depth',
      status: TaskStatus.Todo,
      priority: TaskPriority.Medium,
      category: TaskCategory.Paving,
      dueDate: '2025-09-12',
    }),
    t({
      id: 1002,
      title: 'Scaffolding inspection',
      description: 'Weekly inspection by QA',
      status: TaskStatus.InProgress,
      priority: TaskPriority.High,
      category: TaskCategory.Inspection,
      dueDate: '2025-09-18',
    }),
    t({
      id: 1003,
      title: 'Drainage trench',
      description: 'Excavate and shore trench',
      status: TaskStatus.Completed,
      priority: TaskPriority.Low,
      category: TaskCategory.Drainage,
      dueDate: '2025-09-25',
    }),
  ];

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

  function renderLoadedWith(tasks: Task[]) {
    allMock.setResult(tasks);
    loadingMock.setResult(false);
    loadedMock.setResult(true);
    errorMock.setResult(null);
    store.refreshState();
    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();
    return { fixture, cmp: fixture.componentInstance as TaskListComponent };
  }

  it('dispatches TasksActions.load() on init and renders N TaskCard components', () => {
    const dispatchSpy = spyOn(store, 'dispatch');

    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(TasksActions.load());

    allMock.setResult(DATA);
    loadedMock.setResult(true);
    loadingMock.setResult(false);
    store.refreshState();
    fixture.detectChanges();

    const cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(3);
  });

  it('filters: search (case-insensitive, trims) over title/description', () => {
    const { cmp, fixture } = renderLoadedWith(DATA);

    cmp.setSearch('milling');
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1001]);

    cmp.setSearch('  inspection  ');
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1002]);
  });

  it('filters: priority', () => {
    const { cmp, fixture } = renderLoadedWith(DATA);

    cmp.setPriorityFilter(TaskPriority.High);
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1002]);
  });

  it('filters: date range is inclusive', () => {
    const { cmp, fixture } = renderLoadedWith(DATA);

    cmp.setFromDate('2025-09-12');
    cmp.setToDate('2025-09-18');
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1001, 1002]);

    cmp.setFromDate('2025-09-25');
    cmp.setToDate('2025-09-25');
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1003]);
  });

  it('filters: reset clears search and filters to show all tasks', () => {
    const { cmp, fixture } = renderLoadedWith(DATA);

    cmp.setSearch('milling');
    cmp.setPriorityFilter(TaskPriority.High);
    cmp.setCategoryFilter(TaskCategory.Paving);
    cmp.setStatusFilter(TaskStatus.Todo);
    cmp.setFromDate('2025-09-20');
    cmp.setToDate('2025-09-20');
    fixture.detectChanges();
    expect(cmp.filteredTasks().length).toBeLessThan(3);

    cmp.resetFilters();
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1001, 1002, 1003]);
  });

  it('DOM: number of TaskCard components follows filters', () => {
    const { cmp, fixture } = renderLoadedWith(DATA);

    fixture.detectChanges();
    let cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(3);

    cmp.setSearch('milling');
    fixture.detectChanges();
    cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(1);

    cmp.setSearch('');
    cmp.setPriorityFilter(TaskPriority.High);
    fixture.detectChanges();
    cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(1);

    cmp.setPriorityFilter('all');
    cmp.setFromDate('2025-09-12');
    cmp.setToDate('2025-09-18');
    fixture.detectChanges();
    cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(2);

    cmp.resetFilters();
    fixture.detectChanges();
    cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    expect(cards.length).toBe(3);
  });
});

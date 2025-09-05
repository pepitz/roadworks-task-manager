import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideRouter, Router } from '@angular/router';

import { TaskListComponent } from './task-list';
import { TaskCardComponent } from '../../ui/task-card/task-card';
import { tasksFeature } from '../../data-access/state/task.reducer';
import { TasksActions } from '../../data-access/state';
import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TaskPriority } from '../../../../models/task-priority.enum';
import { TaskCategory } from '../../../../models/task-category.enum';

import {
  DEMO_TASKS,
  overrideTaskSelectors,
  seedTasksInitialState,
  countByDirective,
} from '@testing/test-utils';
import { By } from '@angular/platform-browser';

fdescribe('TaskListComponent (load + filters + DOM)', () => {
  let store: MockStore;
  const initTasksState = seedTasksInitialState();
  let sel: ReturnType<typeof overrideTaskSelectors>;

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
    sel = overrideTaskSelectors(store);
    sel.setLoaded(false);
    sel.setLoading(false);
    sel.setError(null);
    sel.setAll([]);
    sel.refresh();
  });

  function renderLoadedWith(tasks: Task[]) {
    sel.setAll(tasks);
    sel.setLoaded(true);
    sel.setLoading(false);
    sel.setError(null);
    sel.refresh();

    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();
    return { fixture, cmp: fixture.componentInstance as TaskListComponent };
  }

  it('dispatches TasksActions.load() on init and renders N TaskCard components', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(TasksActions.load());

    sel.setAll(DEMO_TASKS);
    sel.setLoaded(true);
    sel.refresh();
    fixture.detectChanges();

    expect(countByDirective(fixture, TaskCardComponent)).toBe(3);
  });

  it('filters: search (case-insensitive, trims) over title/description', () => {
    const { cmp, fixture } = renderLoadedWith(DEMO_TASKS);

    cmp.setSearch('milling');
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1001]);

    cmp.setSearch('  inspection  ');
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1002]);
  });

  it('filters: priority', () => {
    const { cmp, fixture } = renderLoadedWith(DEMO_TASKS);

    cmp.setPriorityFilter(TaskPriority.High);
    fixture.detectChanges();
    expect(cmp.filteredTasks().map((x) => x.id)).toEqual([1002]);

    cmp.setPriorityFilter('all');
    fixture.detectChanges();
    expect(cmp.filteredTasks().length).toBe(3);
  });

  it('filters: date range is inclusive', () => {
    const { cmp, fixture } = renderLoadedWith(DEMO_TASKS);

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
    const { cmp, fixture } = renderLoadedWith(DEMO_TASKS);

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

  it('DOM: TaskCard count follows filters', () => {
    const { cmp, fixture } = renderLoadedWith(DEMO_TASKS);

    expect(countByDirective(fixture, TaskCardComponent)).toBe(3);

    cmp.setSearch('milling');
    fixture.detectChanges();
    expect(countByDirective(fixture, TaskCardComponent)).toBe(1);

    cmp.setSearch('');
    cmp.setPriorityFilter(TaskPriority.High);
    fixture.detectChanges();
    expect(countByDirective(fixture, TaskCardComponent)).toBe(1);

    cmp.setPriorityFilter('all');
    cmp.setFromDate('2025-09-12');
    cmp.setToDate('2025-09-18');
    fixture.detectChanges();
    expect(countByDirective(fixture, TaskCardComponent)).toBe(2);

    cmp.resetFilters();
    fixture.detectChanges();
    expect(countByDirective(fixture, TaskCardComponent)).toBe(3);
  });

  it('navigates to /tasks/new when creating a new task', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    const { cmp } = renderLoadedWith(DEMO_TASKS);

    cmp.openCreate();
    expect(navSpy).toHaveBeenCalledWith(['/tasks/new']);
  });

  it('navigates to /tasks/:id/edit when TaskCard emits edit', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    const { fixture } = renderLoadedWith(DEMO_TASKS);

    const cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    const firstCard = cards[0].componentInstance as TaskCardComponent;
    const firstTask = DEMO_TASKS[0];

    firstCard.edit.emit(firstTask);
    fixture.detectChanges();

    expect(navSpy).toHaveBeenCalledWith(['/tasks', firstTask.id, 'edit']);
  });

  it('dispatches delete action when TaskCard emits deleted and list shrinks', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const { fixture, cmp } = renderLoadedWith(DEMO_TASKS);

    expect(cmp.filteredTasks().length).toBe(3);
    expect(countByDirective(fixture, TaskCardComponent)).toBe(3);

    const cards = fixture.debugElement.queryAll(By.directive(TaskCardComponent));
    const secondCard = cards[1].componentInstance as TaskCardComponent;
    const secondTaskId = DEMO_TASKS[1].id!;

    secondCard.deleted.emit(secondTaskId);
    fixture.detectChanges();

    expect(dispatchSpy).toHaveBeenCalledWith(TasksActions.delete({ id: secondTaskId }));

    const remaining = DEMO_TASKS.filter((t) => t.id !== secondTaskId);
    sel.setAll(remaining);
    sel.refresh();
    fixture.detectChanges();

    expect(cmp.filteredTasks().length).toBe(2);
    expect(countByDirective(fixture, TaskCardComponent)).toBe(2);
  });
});

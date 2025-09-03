import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { TasksContainerComponent } from '../../ui/task-container/task-container';
import { TasksFilters } from '../../ui/tasks-filters/tasks-filters';

import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TaskCategory } from '../../../../models/task-category.enum';
import { TaskPriority } from '../../../../models/task-priority.enum';

import { TasksActions } from '../../data-access/state';
import {
  selectAllTasks,
  selectTasksError,
  selectTasksLoaded,
  selectTasksLoading,
} from '../../data-access/state/task.reducer';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TasksContainerComponent, TasksFilters],
  templateUrl: './task-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskListComponent {
  readonly TaskStatus = TaskStatus;
  readonly TaskCategory = TaskCategory;
  readonly TaskPriority = TaskPriority;

  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly loading = this.store.selectSignal(selectTasksLoading);
  readonly loaded = this.store.selectSignal(selectTasksLoaded);
  private readonly allTasks = this.store.selectSignal(selectAllTasks);
  readonly error = this.store.selectSignal(selectTasksError);

  readonly search = signal<string>('');
  readonly statusFilter = signal<TaskStatus | 'all'>('all');
  readonly priorityFilter = signal<TaskPriority | 'all'>('all');
  readonly categoryFilter = signal<TaskCategory | 'all'>('all');
  readonly fromDateFilter = signal<string>('');
  readonly toDateFilter = signal<string>('');

  readonly filteredTasks = computed(() => {
    const term = this.search().toLowerCase().trim();
    const status = this.statusFilter();
    const priority = this.priorityFilter();
    const category = this.categoryFilter();
    const from = this.fromDateFilter();
    const to = this.toDateFilter();

    return this.allTasks().filter((t) => {
      const hay = `${t.title ?? ''} ${t.description ?? ''} ${t.assignee ?? ''}`.toLowerCase();
      const matchesText = !term || hay.includes(term);
      const matchesStatus = status === 'all' ? true : (t.status as TaskStatus) === status;
      const matchesPriority = priority === 'all' ? true : (t.priority as TaskPriority) === priority;
      const matchesCategory = category === 'all' ? true : (t.category as TaskCategory) === category;

      const due = t.dueDate ? t.dueDate.slice(0, 10) : '';
      const afterFrom = !from || (due && due >= from);
      const beforeTo = !to || (due && due <= to);

      return (
        matchesText && matchesStatus && matchesPriority && matchesCategory && afterFrom && beforeTo
      );
    });
  });

  readonly invalidDateRange = computed(() => {
    const from = this.fromDateFilter();
    const to = this.toDateFilter();
    return !!from && !!to && from > to;
  });

  readonly showInitialLoading = computed(
    () => this.loading() && !this.loaded() && this.filteredTasks().length === 0
  );

  constructor() {
    if (!this.loaded() && this.allTasks().length === 0) {
      this.store.dispatch(TasksActions.load());
    }
  }

  setSearch(v: string): void {
    this.search.set(v);
  }
  setStatusFilter(v: string): void {
    this.statusFilter.set(v as TaskStatus | 'all');
  }
  setPriorityFilter(v: string): void {
    this.priorityFilter.set(v as TaskPriority | 'all');
  }
  setCategoryFilter(v: string): void {
    this.categoryFilter.set(v as TaskCategory | 'all');
  }

  setFromDate(v: string): void {
    const min = todayStr();
    let val = v || '';
    if (val && val < min) val = min;
    const to = this.toDateFilter();
    if (val && to && val > to) this.toDateFilter.set(val);
    this.fromDateFilter.set(val);
  }

  setToDate(v: string): void {
    const min = todayStr();
    let val = v || '';
    if (val && val < min) val = min;
    const from = this.fromDateFilter();
    if (from && val && val < from) val = from;
    this.toDateFilter.set(val);
  }

  resetFilters(): void {
    this.search.set('');
    this.statusFilter.set('all');
    this.priorityFilter.set('all');
    this.categoryFilter.set('all');
    this.fromDateFilter.set('');
    this.toDateFilter.set('');
  }

  openCreate(): void {
    this.router.navigate(['/tasks/new']);
  }

  openEdit(t: Task): void {
    this.router.navigate(['/tasks', t.id, 'edit']);
  }

  onDelete(id: number): void {
    this.store.dispatch(TasksActions.delete({ id }));
  }
}

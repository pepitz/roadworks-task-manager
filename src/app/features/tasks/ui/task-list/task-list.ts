import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { TaskFormComponent } from '../task-form/task-form';
import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TasksActions } from '../../data-access/state';
import {
  selectAllTasks,
  selectTasksError,
  selectTasksLoaded,
  selectTasksLoading,
} from '../../data-access/state/task.reducer';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  templateUrl: './task-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskListComponent {
  readonly TaskStatus = TaskStatus;
  private readonly store = inject(Store);

  readonly loading = this.store.selectSignal(selectTasksLoading);
  readonly loaded = this.store.selectSignal(selectTasksLoaded);
  private readonly allTasks = this.store.selectSignal(selectAllTasks);
  readonly error = this.store.selectSignal(selectTasksError);

  readonly search = signal<string>('');
  readonly statusFilter = signal<TaskStatus | 'all'>('all');

  readonly filteredTasks = computed(() => {
    const term = this.search().toLowerCase().trim();
    const status = this.statusFilter();
    return this.allTasks().filter((t) => {
      const hay = `${t.title ?? ''} ${t.description ?? ''} ${t.assignee ?? ''}`.toLowerCase();
      const matchesText = !term || hay.includes(term);
      const matchesStatus = status === 'all' ? true : (t.status as TaskStatus) === status;
      return matchesText && matchesStatus;
    });
  });

  readonly showInitialLoading = computed(
    () => this.loading() && !this.loaded() && this.filteredTasks().length === 0
  );

  readonly formOpen = signal(false);
  readonly formMode = signal<'create' | 'edit'>('create');
  readonly selectedTask = signal<Task | null>(null);

  constructor() {
    if (!this.loaded() && this.allTasks().length === 0) {
      this.store.dispatch(TasksActions.load());
    }
  }

  setSearch(value: string): void {
    this.search.set(value);
  }

  setStatusFilter(value: string): void {
    this.statusFilter.set(value as TaskStatus | 'all');
  }

  openCreate(): void {
    this.formMode.set('create');
    this.selectedTask.set(null);
    this.formOpen.set(true);
  }

  openEdit(t: Task): void {
    this.formMode.set('edit');
    this.selectedTask.set(t);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
  }

  onSave(value: Omit<Task, 'id'> | Task): void {
    if ('id' in value) {
      this.store.dispatch(TasksActions.update({ task: value }));
    } else {
      this.store.dispatch(TasksActions.add({ task: value }));
    }
    this.selectedTask.set(null);
    this.closeForm();
  }

  onDelete(id: number): void {
    this.store.dispatch(TasksActions.delete({ id }));
  }
}

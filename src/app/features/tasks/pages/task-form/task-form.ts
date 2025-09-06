import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TaskPriority } from '../../../../models/task-priority.enum';
import { TaskCategory } from '../../../../models/task-category.enum';

import { TasksActions } from '../../data-access/state';
import { selectTaskEntities, selectTasksLoaded } from '../../data-access/state/task.reducer';
import { AppButton } from "src/app/shared/ui";

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AppButton],
  templateUrl: './task-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFormComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(Store);

  private readonly idParam = toSignal(
    this.route.paramMap.pipe(
      map((pm) => {
        const raw = pm.get('id');
        if (!raw) return NaN;
        const n = Number(raw);
        return Number.isFinite(n) ? n : NaN;
      })
    ),
    { initialValue: NaN }
  );

  private readonly loaded = this.store.selectSignal(selectTasksLoaded);
  private readonly entities = this.store.selectSignal(selectTaskEntities);

  readonly isEdit = computed(() => Number.isFinite(this.idParam()));
  readonly task = computed<Task | undefined>(() => {
    if (!this.isEdit()) return undefined;
    const id = this.idParam() as number;
    return this.entities()[id];
  });

  readonly statusOptions = Object.values(TaskStatus);
  readonly priorityOptions = Object.values(TaskPriority);
  readonly categoryOptions = Object.values(TaskCategory);

  readonly form = new FormGroup({
    title: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl<string>(''),
    status: new FormControl<TaskStatus | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    priority: new FormControl<TaskPriority | ''>(''),
    category: new FormControl<TaskCategory | ''>(''),

    dueDate: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    effect(() => {
      if (this.isEdit() && !this.loaded()) {
        this.store.dispatch(TasksActions.load());
      }
    });

    effect(() => {
      if (!this.isEdit()) return;
      const t = this.task();
      if (!t) return;
      this.form.setValue(
        {
          title: t.title ?? '',
          description: t.description ?? '',
          status: t.status,
          priority: (t.priority as TaskPriority) ?? '',
          category: (t.category as TaskCategory) ?? '',
          dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
        },
        { emitEvent: false }
      );
    });
  }

  cancel(): void {
    this.router.navigate(['/tasks']);
  }

  save(): void {
    if (this.form.invalid) return;

    const v = this.form.value;
    const payloadBase = {
      title: v.title!.trim(),
      description: v.description?.trim() || undefined,
      status: v.status as TaskStatus,
      priority: (v.priority as TaskPriority) || undefined,
      category: (v.category as TaskCategory) || undefined,
      dueDate: v.dueDate ? new Date(v.dueDate).toISOString() : new Date().toISOString(),
    };

    if (this.isEdit()) {
      const id = this.idParam() as number;
      const updated: Task = { id, ...payloadBase };
      this.store.dispatch(TasksActions.update({ task: updated }));
    } else {
      this.store.dispatch(TasksActions.add({ task: payloadBase }));
    }

    this.router.navigate(['/tasks']);
  }
}

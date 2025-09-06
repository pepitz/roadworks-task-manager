import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, merge } from 'rxjs';
import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TaskPriority } from '../../../../models/task-priority.enum';
import { TaskCategory } from '../../../../models/task-category.enum';
import { TasksActions } from '../../data-access/state';
import { selectTaskEntities, selectTasksLoaded } from '../../data-access/state/task.reducer';
import { AppButton, SelectInputComponent } from 'src/app/shared/ui';
import { DateInputComponent } from 'src/app/shared/ui/date-input/date-input';
import { isoDateValidator, todayIso } from 'src/app/shared/utilities/date/iso-date.validator';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, AppButton, DateInputComponent, SelectInputComponent],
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

  readonly statusOptions = Object.values(TaskStatus) as TaskStatus[];
  readonly priorityOptions = Object.values(TaskPriority) as TaskPriority[];
  readonly categoryOptions = Object.values(TaskCategory) as TaskCategory[];
  readonly today = todayIso();

  readonly statusOpts = this.statusOptions.map((s) => ({ value: String(s), label: String(s) }));
  readonly priorityOpts = this.priorityOptions.map((p) => ({ value: String(p), label: String(p) }));
  readonly categoryOpts = this.categoryOptions.map((c) => ({ value: String(c), label: String(c) }));

  readonly form = new FormGroup({
    title: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    status: new FormControl<TaskStatus>(Object.values(TaskStatus)[0] as TaskStatus, {
      nonNullable: true,
    }),
    priority: new FormControl<TaskPriority>(Object.values(TaskPriority)[0] as TaskPriority, {
      nonNullable: true,
    }),
    category: new FormControl<TaskCategory>(Object.values(TaskCategory)[0] as TaskCategory, {
      nonNullable: true,
    }),
    dueDate: new FormControl<string>('', {
      nonNullable: true,
      validators: [
        isoDateValidator({ required: true, min: () => this.today, allowSameDay: false }),
      ],
    }),
  });

  private readonly titleTick = toSignal(
    merge(this.form.controls.title.valueChanges, this.form.controls.title.statusChanges),
    { initialValue: null }
  );
  private readonly descriptionTick = toSignal(
    merge(
      this.form.controls.description.valueChanges,
      this.form.controls.description.statusChanges
    ),
    { initialValue: null }
  );
  private readonly dueTick = toSignal(
    merge(this.form.controls.dueDate.valueChanges, this.form.controls.dueDate.statusChanges),
    { initialValue: null }
  );

  readonly titleInvalid = computed(() => {
    this.titleTick();
    const c = this.form.controls.title;
    return c.invalid && (c.touched || c.dirty);
  });
  readonly descriptionInvalid = computed(() => {
    this.descriptionTick();
    const c = this.form.controls.description;
    return c.invalid && (c.touched || c.dirty);
  });
  readonly dueInvalid = computed(() => {
    this.dueTick();
    const c = this.form.controls.dueDate;
    return c.invalid && (c.touched || c.dirty);
  });
  readonly dueErrors = computed(() => {
    this.dueTick();
    return this.form.controls.dueDate.errors || {};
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
          status: t.status ?? (Object.values(TaskStatus)[0] as TaskStatus),
          priority:
            (t.priority as TaskPriority) ?? (Object.values(TaskPriority)[0] as TaskPriority),
          category:
            (t.category as TaskCategory) ?? (Object.values(TaskCategory)[0] as TaskCategory),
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    const payloadBase = {
      title: v.title!.trim(),
      description: v.description!.trim(),
      status: v.status as TaskStatus,
      priority: v.priority as TaskPriority,
      category: v.category as TaskCategory,
      dueDate: new Date(v.dueDate as string).toISOString(),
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

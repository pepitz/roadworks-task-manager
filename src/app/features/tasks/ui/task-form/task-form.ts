import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';

function normalizeStatus(value: string | TaskStatus | null | undefined): TaskStatus {
  const v = (value ?? '').toString().toLowerCase().trim();
  if (v === 'todo' || v === 'to-do' || v === 'pending') return TaskStatus.Todo;
  if (v === 'in-progress' || v === 'inprogress' || v === 'doing') return TaskStatus.InProgress;
  if (v === 'completed' || v === 'done' || v === 'finished') return TaskStatus.Completed;
  return TaskStatus.Todo;
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFormComponent {
  readonly TaskStatus = TaskStatus;

  readonly mode = input<'create' | 'edit'>('create');
  readonly task = input<Task | null>(null);

  readonly cancelled = output<void>();
  readonly saved = output<Omit<Task, 'id'> | Task>();

  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    title: this.fb.control('', [Validators.required, Validators.maxLength(120)]),
    description: this.fb.control<string | null>(null),
    status: this.fb.control<TaskStatus>(TaskStatus.Todo, { nonNullable: true }),
    dueDate: this.fb.control('', [Validators.required]),
  });

  private readonly syncInputs = effect(() => {
    const t = this.task();
    if (t) {
      this.form.patchValue(
        {
          title: t.title ?? '',
          description: t.description ?? '',
          status: normalizeStatus(t.status),
          dueDate: (t.dueDate ?? '').slice(0, 10),
        },
        { emitEvent: false }
      );
    } else {
      this.form.reset(
        {
          title: '',
          description: '',
          status: TaskStatus.Todo,
          dueDate: '',
        },
        { emitEvent: false }
      );
    }
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const payloadBase = {
      title: v.title!,
      description: v.description ?? '',
      status: normalizeStatus(v.status!),
      dueDate: v.dueDate!,
    };

    if (this.mode() === 'edit' && this.task()) {
      this.saved.emit({ id: this.task()!.id, ...payloadBase });
    } else {
      this.saved.emit(payloadBase);
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}

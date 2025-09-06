import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Task } from '../../../../models/task.model';
import { TaskStatusLabelPipe } from '../task-status.pipe';
import { AppButton } from 'src/app/shared/ui';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [TaskStatusLabelPipe, AppButton, DatePipe],
  templateUrl: './task-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly task = input<Task>();
  readonly edit = output<Task>();
  readonly deleted = output<number>();

  onEdit(): void {
    const t = this.task();
    if (t) this.edit.emit(t);
  }

  onDelete(): void {
    const t = this.task();
    if (t) this.deleted.emit(t.id);
  }
}

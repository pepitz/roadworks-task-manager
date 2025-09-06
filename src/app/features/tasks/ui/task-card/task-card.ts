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

  onEdit(ev: MouseEvent): void {
    const t = this.task();

    ev.stopPropagation();
    if (t) this.edit.emit(t);
  }

  onDelete(ev: MouseEvent): void {
    const t = this.task();

    ev.stopPropagation();
    if (t) this.deleted.emit(t.id);
  }
}

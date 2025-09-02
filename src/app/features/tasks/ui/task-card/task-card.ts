import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../../../models/task.model';
import { TaskStatusLabelPipe } from '../task-status.pipe';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, TaskStatusLabelPipe],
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

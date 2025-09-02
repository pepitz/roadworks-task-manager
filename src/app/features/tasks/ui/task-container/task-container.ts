import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../../../models/task.model';
import { TaskCardComponent } from '../task-card/task-card';

@Component({
  selector: 'app-tasks-container',
  standalone: true,
  imports: [CommonModule, TaskCardComponent],
  templateUrl: './task-container.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksContainerComponent {
  readonly tasks = input<Task[]>([]);
  readonly edit = output<Task>();
  readonly deleted = output<number>();
}

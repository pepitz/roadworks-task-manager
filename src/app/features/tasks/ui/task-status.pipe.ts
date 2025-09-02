import { Pipe, PipeTransform } from '@angular/core';
import { TaskStatus } from '../../../models/task-status.enum';

@Pipe({ name: 'taskStatusLabel', standalone: true })
export class TaskStatusLabelPipe implements PipeTransform {
  transform(status: string | TaskStatus | null | undefined): string {
    switch ((status ?? '').toString().toLowerCase()) {
      case TaskStatus.Todo:
        return 'To-do';
      case TaskStatus.InProgress:
        return 'In progress';
      case TaskStatus.Completed:
        return 'Completed';
      default:
        return 'To-do';
    }
  }
}

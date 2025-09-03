import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tasks-filters',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tasks-filters.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksFilters {
  search = input<string>('');
  status = input<string>('all');
  priority = input<string>('all');
  category = input<string>('all');
  fromDate = input<string>('');
  toDate = input<string>('');
  searchChange = output<string>();
  statusChange = output<string>();
  priorityChange = output<string>();
  categoryChange = output<string>();
  fromDateChange = output<string>();
  toDateChange = output<string>();
  resetClicked = output<void>();
}

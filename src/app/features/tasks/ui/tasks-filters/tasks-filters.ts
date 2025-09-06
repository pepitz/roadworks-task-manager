import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppButton } from 'src/app/shared/ui';
import { SelectInputComponent, SelectOption } from 'src/app/shared/ui/select-input/select-input';

@Component({
  selector: 'app-tasks-filters',
  standalone: true,
  imports: [FormsModule, AppButton, SelectInputComponent],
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

  readonly statusOpts: SelectOption[] = [
    { value: 'all', label: 'All status' },
    { value: 'todo', label: 'To-do' },
    { value: 'in-progress', label: 'In progress' },
    { value: 'completed', label: 'Completed' },
  ];

  readonly priorityOpts: SelectOption[] = [
    { value: 'all', label: 'All priorities' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  readonly categoryOpts: SelectOption[] = [
    { value: 'all', label: 'All categories' },
    { value: 'earthworks', label: 'Earthworks' },
    { value: 'paving', label: 'Paving' },
    { value: 'structures', label: 'Structures' },
    { value: 'drainage', label: 'Drainage' },
    { value: 'traffic-management', label: 'Traffic management' },
    { value: 'safety', label: 'Safety' },
    { value: 'inspection', label: 'Inspection' },
    { value: 'utilities', label: 'Utilities' },
  ];
}

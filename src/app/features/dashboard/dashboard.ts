import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  selectDueTodayCount,
  selectOverdueCount,
  selectTotalTasks,
} from '../tasks/data-access/state/task.reducer';

@Component({
  selector: 'rw-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private store = inject(Store);
  total = this.store.selectSignal(selectTotalTasks);
  overdue = this.store.selectSignal(selectOverdueCount);
  dueToday = this.store.selectSignal(selectDueTodayCount);
}

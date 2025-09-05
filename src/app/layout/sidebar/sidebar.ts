import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { RouterLink, RouterLinkActive } from '@angular/router';

import { Store } from '@ngrx/store';
import { authFeature } from '../../shared/auth/state/auth.reducer';

export interface NavItem {
  label: string;
  link: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-[240px] p-4',
  },
})
export class AppSidebarComponent {
  navigate = output<void>();
  readonly items = input<NavItem[]>([
    { label: 'Dashboard', link: '/dashboard' },
    { label: 'Tasks', link: '/tasks' },
  ]);
  private store = inject(Store);
  isAuthenticated = this.store.selectSignal(authFeature.selectIsAuthenticated);
}

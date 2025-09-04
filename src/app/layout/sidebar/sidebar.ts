import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../shared/auth/auth.service';
import { Store } from '@ngrx/store';
import { authFeature } from '../../shared/auth/state/auth.reducer';

export interface NavItem {
  label: string;
  link: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-[240px] p-4',
  },
})
export class AppSidebarComponent {
  readonly items = input<NavItem[]>([
    { label: 'Dashboard', link: '/dashboard' },
    { label: 'Tasks', link: '/tasks' },
  ]);

  private store = inject(Store);
  isAuthenticated = this.store.selectSignal(authFeature.selectIsAuthenticated);
}

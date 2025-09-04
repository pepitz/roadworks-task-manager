import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { authFeature } from '../../shared/auth/state/auth.reducer';
import { AuthActions } from '../../shared/auth/state/auth.actions';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeaderComponent {
  appName = input.required<string>();

  private readonly store = inject(Store);
  private readonly router = inject(Router);

  user = this.store.selectSignal(authFeature.selectUser);
  isAuthenticated = this.store.selectSignal(authFeature.selectIsAuthenticated);

  displayName = computed(() => this.user()?.name || this.user()?.email || '');

  onAuthPage = signal<boolean>(false);

  constructor() {
    this.onAuthPage.set(this.router.url.startsWith('/login'));
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.onAuthPage.set(this.router.url.startsWith('/login'));
    });
  }

  // No login() button anymore

  logout() {
    this.store.dispatch(AuthActions.logout());
  }
}

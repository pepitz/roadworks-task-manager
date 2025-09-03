import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../shared/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeaderComponent {
  appName = input.required<string>();

  private auth = inject(AuthService);
  private router = inject(Router);

  user = this.auth.user;
  isAuthenticated = this.auth.isAuthenticated;

  displayName = computed(() => this.user()?.name || this.user()?.email || '');

  onAuthPage = signal<boolean>(false);

  constructor() {
    this.onAuthPage.set(this.router.url.startsWith('/login'));
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.onAuthPage.set(this.router.url.startsWith('/login'));
    });
  }

  login() {
    this.router.navigateByUrl('/login');
  }

  logout() {
    this.auth.logout();
  }
}

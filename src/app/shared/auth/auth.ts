import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'rw-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AuthComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  isSignUp = signal(false);
  pending = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    if (this.auth.isAuthenticated()) this.router.navigateByUrl('/tasks');
    effect(() => {
      const signup = this.isSignUp();
      const nameCtrl = this.form.get('name');
      if (signup) {
        nameCtrl?.setValidators([Validators.required, Validators.minLength(2)]);
      } else {
        nameCtrl?.clearValidators();
      }
      nameCtrl?.updateValueAndValidity({ emitEvent: false });
    });
  }

  toggleMode() {
    this.isSignUp.update((v) => !v);
    this.error.set(null);
  }

  submit() {
    if (this.form.invalid || this.pending()) return;
    this.pending.set(true);
    this.error.set(null);

    const { email, password, name } = this.form.value as {
      email: string;
      password: string;
      name?: string;
    };

    const req$ = this.isSignUp()
      ? this.auth.register({ email, password, name })
      : this.auth.login({ email, password });

    req$.pipe(finalize(() => this.pending.set(false))).subscribe({
      next: (res) => {
        this.auth.setSession(res.accessToken, res.user);
        this.router.navigateByUrl('/tasks');
      },
      error: () => {
        this.error.set(this.isSignUp() ? 'Registration failed' : 'Invalid email or password');
      },
    });
  }
}

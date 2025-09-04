import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { authFeature } from './state/auth.reducer';
import { AuthActions } from './state/auth.actions';

@Component({
  selector: 'rw-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AuthComponent {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);

  isSignUp = signal(false);
  pending = this.store.selectSignal(authFeature.selectLoading);
  error = this.store.selectSignal(authFeature.selectError);
  isAuthed = this.store.selectSignal(authFeature.selectIsAuthenticated);

  form = this.fb.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    effect(() => {
      if (this.isAuthed()) {
        this.router.navigateByUrl('/tasks');
      }
    });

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
    this.store.dispatch(AuthActions.clearError());
  }

  submit() {
    if (this.form.invalid || this.pending()) return;
    this.store.dispatch(AuthActions.clearError());

    const { email, password, name } = this.form.getRawValue() as {
      email: string;
      password: string;
      name?: string;
    };

    if (this.isSignUp()) {
      this.store.dispatch(AuthActions.register({ email, password, name }));
    } else {
      this.store.dispatch(AuthActions.login({ email, password }));
    }
  }
}

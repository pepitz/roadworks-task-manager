import { inject, Injectable } from '@angular/core';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { catchError, map, of, switchMap, tap, withLatestFrom } from 'rxjs';

import { AuthActions } from './auth.actions';
import { authFeature } from './auth.reducer';
import { AuthService } from '../auth.service';

import { TasksActions } from '../../../features/tasks/data-access/state/task.actions';
import { Store } from '@ngrx/store';

@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ email, password }) =>
        this.auth.login({ email, password }).pipe(
          map(({ user, accessToken }) => AuthActions.loginSuccess({ user, token: accessToken })),
          catchError((err) => {
            const msg =
              err?.status === 401
                ? 'Invalid email or password'
                : err?.error?.message ?? 'Login failed';
            return of(AuthActions.loginFailure({ error: msg }));
          })
        )
      )
    )
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      switchMap(({ email, password, name }) =>
        this.auth.register({ email, password, name }).pipe(
          map(({ user, accessToken }) => AuthActions.registerSuccess({ user, token: accessToken })),
          catchError((err) =>
            of(AuthActions.registerFailure({ error: err?.error?.message ?? 'Registration failed' }))
          )
        )
      )
    )
  );

  persistOnAuthSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess, AuthActions.registerSuccess),
        tap(({ user, token }) => this.auth.setSession(token!, user))
      ),
    { dispatch: false }
  );

  navigateOnAuthSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess, AuthActions.registerSuccess),
        tap(() => this.router.navigate(['/tasks'], { replaceUrl: true }))
      ),
    { dispatch: false }
  );

  initHydrate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => AuthActions.hydrateFromStorage())
    )
  );

  hydrate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.hydrateFromStorage),
      map(() => {
        const token = this.auth.getToken();
        const user = this.auth.getStoredUser();
        return AuthActions.hydrated({ user, token });
      })
    )
  );

  navigateOnHydratedIfAuthed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.hydrated),
        withLatestFrom(this.store.select(authFeature.selectIsAuthenticated)),
        tap(([_, ok]) => {
          if (ok) {
            const url = this.router.url || '/';
            if (url === '/' || url.startsWith('/login')) {
              this.router.navigate(['/tasks'], { replaceUrl: true });
            }
          }
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        switchMap(() => {
          this.auth.clearSession();
          return of(TasksActions.resetAll());
        }),
        tap(() => this.router.navigate(['/login'], { replaceUrl: true }))
      ),
    { dispatch: true }
  );
}

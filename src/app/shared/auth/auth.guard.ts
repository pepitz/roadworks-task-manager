import { CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs';
import { authFeature } from './state/auth.reducer';

export const authCanMatch: CanMatchFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  return store.select(authFeature.selectIsAuthenticated).pipe(
    take(1),
    map((ok) => (ok ? true : router.createUrlTree(['/login'])))
  );
};

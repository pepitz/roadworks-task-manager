import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AuthUser } from './auth.models';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    login: props<{ email: string; password: string }>(),
    loginSuccess: props<{ user: AuthUser; token: string }>(),
    loginFailure: props<{ error: string }>(),
    register: props<{ email: string; password: string; name?: string }>(),
    registerSuccess: props<{ user: AuthUser; token: string }>(),
    registerFailure: props<{ error: string }>(),
    hydrateFromStorage: emptyProps(),
    hydrated: props<{ user: AuthUser; token: string | null }>(),
    logout: emptyProps(),
    clearError: emptyProps(),
  },
});

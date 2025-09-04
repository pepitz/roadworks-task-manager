import { createFeature, createReducer, on, createSelector } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { AuthStateModel } from './auth.models';

export const AUTH_FEATURE_KEY = 'auth';

const initialState: AuthStateModel = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const reducer = createReducer(
  initialState,
  on(AuthActions.login, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.loginSuccess, (state, { user, token }) => ({
    ...state,
    user,
    token,
    isAuthenticated: !!token,
    loading: false,
    error: null,
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(AuthActions.register, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.registerSuccess, (state, { user, token }) => ({
    ...state,
    user,
    token,
    isAuthenticated: !!token,
    loading: false,
    error: null,
  })),
  on(AuthActions.registerFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(AuthActions.hydrated, (state, { user, token }) => ({
    ...state,
    user,
    token,
    isAuthenticated: !!token,
    loading: false,
  })),
  on(AuthActions.logout, () => ({ ...initialState })),
  on(AuthActions.clearError, (state) => ({ ...state, error: null }))
);

export const authFeature = createFeature({
  name: AUTH_FEATURE_KEY,
  reducer,
  extraSelectors: ({ selectAuthState }) => {
    const selectUser = createSelector(selectAuthState, (s) => s.user);
    const selectToken = createSelector(selectAuthState, (s) => s.token);
    const selectIsAuthenticated = createSelector(selectAuthState, (s) => s.isAuthenticated);
    const selectLoading = createSelector(selectAuthState, (s) => s.loading);
    const selectError = createSelector(selectAuthState, (s) => s.error);
    return {
      selectUser,
      selectToken,
      selectIsAuthenticated,
      selectLoading,
      selectError,
    };
  },
});

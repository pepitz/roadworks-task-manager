import { authFeature } from './auth.reducer';
import { AuthActions } from './auth.actions';

describe('auth.reducer (minimum, aligned)', () => {
  const reduce = (state: any, action: any) => authFeature.reducer(state, action);

  it('initial state', () => {
    const s = reduce(undefined, { type: '@@init' } as any);
    expect(s.user).toBeNull();
    expect(s.token).toBeNull();
    expect(s.isAuthenticated).toBeFalse();
    expect(s.loading).toBeFalse();
    expect(s.error).toBeNull();
  });

  it('login → loading true, error cleared', () => {
    const s0 = reduce(undefined, { type: '@@init' } as any);
    const s = reduce(s0, AuthActions.login({ email: 'a@b.c', password: 'secret1' }));
    expect(s.loading).toBeTrue();
    expect(s.error).toBeNull();
  });

  it('loginSuccess → sets user/token/isAuthenticated, loading false, error null', () => {
    let s = reduce(undefined, { type: '@@init' } as any);
    s = reduce(
      s,
      AuthActions.loginSuccess({ user: { id: 1, email: 'a@b.c', name: 'A' }, token: 't' })
    );
    expect(s.loading).toBeFalse();
    expect(s.token).toBe('t');
    expect(s.user?.email).toBe('a@b.c');
    expect(s.isAuthenticated).toBeTrue();
    expect(s.error).toBeNull();
  });

  it('loginFailure → error set, loading false (no auth)', () => {
    let s = reduce(undefined, { type: '@@init' } as any);
    s = reduce(s, AuthActions.loginFailure({ error: 'Invalid' }));
    expect(s.loading).toBeFalse();
    expect(s.error).toBe('Invalid');
    expect(s.isAuthenticated).toBeFalse();
  });

  it('registerSuccess → mirrors loginSuccess', () => {
    const s = reduce(
      undefined,
      AuthActions.registerSuccess({ user: { id: 2, email: 'b@c.d', name: 'B' }, token: 'tok' })
    );
    expect(s.user?.id).toBe(2);
    expect(s.token).toBe('tok');
    expect(s.isAuthenticated).toBeTrue();
    expect(s.loading).toBeFalse();
  });

  it('hydrated → restores user/token/isAuthenticated, loading false', () => {
    const s = reduce(
      undefined,
      AuthActions.hydrated({ user: { id: 9, email: 'x@y.z', name: 'X' }, token: 'T' })
    );
    expect(s.user?.id).toBe(9);
    expect(s.token).toBe('T');
    expect(s.isAuthenticated).toBeTrue();
    expect(s.loading).toBeFalse();
  });

  it('clearError → sets error null', () => {
    const s1 = reduce(undefined, AuthActions.loginFailure({ error: 'Oops' }));
    const s2 = reduce(s1, AuthActions.clearError());
    expect(s2.error).toBeNull();
  });

  it('logout → resets to initial', () => {
    const authed = reduce(
      undefined,
      AuthActions.loginSuccess({ user: { id: 1, email: 'a@b.c', name: 'A' }, token: 't' })
    );
    const s = reduce(authed, AuthActions.logout());
    expect(s).toEqual(
      jasmine.objectContaining({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      })
    );
  });

  it('selectors: isAuthenticated/loading/error', () => {
    const base = reduce(undefined, { type: '@@init' } as any);
    const authed = reduce(
      base,
      AuthActions.loginSuccess({
        user: { id: 1, email: 'a@b.c', name: 'A' },
        token: 't',
      })
    );
    const rootAuthed: any = { [authFeature.name]: authed };
    expect(authFeature.selectIsAuthenticated(rootAuthed)).toBeTrue();

    const rootLoading: any = { [authFeature.name]: { ...base, loading: true } };
    expect(authFeature.selectLoading(rootLoading)).toBeTrue();

    const rootError: any = { [authFeature.name]: { ...base, error: 'Oops' } };
    expect(authFeature.selectError(rootError)).toBe('Oops');
  });
});

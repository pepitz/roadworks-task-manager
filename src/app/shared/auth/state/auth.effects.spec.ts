import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, firstValueFrom, take } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AuthEffects } from './auth.effects';
import { AuthService } from '../auth.service';
import { AuthActions } from './auth.actions';

const { login, loginSuccess, loginFailure } = AuthActions;

describe('AuthEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: AuthEffects;
  let http: HttpTestingController;

  beforeEach(async () => {
    actions$ = new ReplaySubject<any>(1);

    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideMockActions(() => actions$),
        provideMockStore({ initialState: {} }),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
        AuthEffects,
      ],
    }).compileComponents();

    effects = TestBed.inject(AuthEffects);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('login$ dispatches loginSuccess on 200', async () => {
    const email = 'demo@demo.com';
    const password = 'demo';

    const resultP = firstValueFrom(effects.login$.pipe(take(1)));
    actions$.next(login({ email, password }));

    const req = http.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    req.flush({ accessToken: 'abc.123', user: { id: 1, email, name: 'Demo' } });

    const result = await resultP;
    expect(result).toEqual(
      loginSuccess({ user: { id: 1, email, name: 'Demo' }, token: 'abc.123' })
    );
  });

  it('login$ dispatches loginFailure on 401', async () => {
    const email = 'x@y.z';
    const password = 'bad';

    const resultP = firstValueFrom(effects.login$.pipe(take(1)));
    actions$.next(login({ email, password }));

    const req = http.expectOne('/api/login');
    req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

    const result = await resultP;
    expect(result.type).toBe(loginFailure.type);
  });
});

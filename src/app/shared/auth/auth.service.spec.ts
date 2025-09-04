import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
      ],
    }).compileComponents();

    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('login() POSTs /api/login with credentials and returns mapped payload', async () => {
    const email = 'demo@demo.com';
    const password = 'demo';

    const promise = firstValueFrom(service.login({ email, password }));

    const req = http.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email, password });
    req.flush({ accessToken: 'abc.123', user: { id: 1, email, name: 'Demo' } });

    const res: any = await promise;
    expect(res).toBeTruthy();
    expect(res.user?.email).toBe(email);
    const token = 'token' in res ? res.token : res.accessToken;
    expect(token).toBeTruthy();
  });

  it('login() surfaces 401 errors', async () => {
    const email = 'no@user.com';
    const password = 'bad';

    const promise = firstValueFrom(service.login({ email, password }).pipe());

    const req = http.expectOne('/api/login');
    req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

    await expectAsync(promise).toBeRejected();
  });
});

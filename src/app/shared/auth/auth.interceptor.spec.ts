// src/app/shared/auth/auth.interceptor.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { HttpRequest, HttpResponse, type HttpEvent } from '@angular/common/http';
import { of, firstValueFrom } from 'rxjs';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor (function, direct)', () => {
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideMockStore({ initialState: {} })],
    }).compileComponents();

    store = TestBed.inject(MockStore);
  });

  it('adds Authorization header when token exists (from Store)', async () => {
    spyOn(store, 'select').and.returnValue(of('abc.123'));

    const req = new HttpRequest('GET', '/api/tasks');
    let forwarded: HttpRequest<any> | undefined;

    const next = (r: HttpRequest<any>) => {
      forwarded = r;
      return of(new HttpResponse({ status: 200 })) as unknown as ReturnType<typeof authInterceptor>;
    };

    await firstValueFrom(TestBed.runInInjectionContext(() => authInterceptor(req, next)));

    expect(forwarded).toBeTruthy();
    expect(forwarded!.headers.get('Authorization')).toBe('Bearer abc.123');
  });

  it('omits Authorization header when token is missing', async () => {
    spyOn(store, 'select').and.returnValue(of(null));

    const req = new HttpRequest('GET', '/api/tasks');
    let forwarded: HttpRequest<any> | undefined;

    const next = (r: HttpRequest<any>) => {
      forwarded = r;
      return of(new HttpResponse({ status: 200 })) as unknown as ReturnType<typeof authInterceptor>;
    };

    await firstValueFrom(TestBed.runInInjectionContext(() => authInterceptor(req, next)));

    expect(forwarded).toBeTruthy();
    expect(forwarded!.headers.get('Authorization')).toBeNull();
  });
});

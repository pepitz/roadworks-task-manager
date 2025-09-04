import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import {
  UrlTree,
  UrlSegment,
  Router,
  provideRouter,
  type GuardResult,
  type MaybeAsync,
} from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { authCanMatch } from './auth.guard';

async function resolveGuard(result: MaybeAsync<GuardResult>): Promise<GuardResult> {
  if (result instanceof Promise) return await result;
  if (isObservable(result as any)) return await firstValueFrom(result as any);
  return result as GuardResult;
}

describe('authCanMatch (functional guard)', () => {
  let store: MockStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideMockStore({ initialState: {} }),
        provideRouter([]),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
  });

  it('allows matching when authenticated', async () => {
    spyOn(store, 'select').and.returnValue(of(true));

    const result = await TestBed.runInInjectionContext(async () =>
      resolveGuard(authCanMatch({} as any, [] as UrlSegment[]))
    );

    expect(result).toBeTrue();
  });

  it('redirects to /login (UrlTree or RedirectCommand) when not authenticated', async () => {
    spyOn(store, 'select').and.returnValue(of(false));

    const result = await TestBed.runInInjectionContext(async () =>
      resolveGuard(authCanMatch({} as any, [] as UrlSegment[]))
    );

    if (result === true) fail('Expected redirect/false when unauthenticated');

    let redirectedToLogin = false;

    if (result instanceof UrlTree) {
      redirectedToLogin = router.serializeUrl(result) === '/login';
    } else if (result && typeof result === 'object') {
      const anyRes = result as any;
      if (anyRes.urlTree instanceof UrlTree) {
        redirectedToLogin = router.serializeUrl(anyRes.urlTree) === '/login';
      } else if (Array.isArray(anyRes.commands)) {
        redirectedToLogin = anyRes.commands.join('/') === 'login';
      }
    }

    expect(redirectedToLogin || result === false).toBeTrue();
  });
});

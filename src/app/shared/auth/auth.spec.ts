import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideRouter } from '@angular/router';

import AuthComponent from './auth';
import { AuthActions } from './state/auth.actions';

fdescribe('AuthComponent (minimum)', () => {
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideMockStore({ initialState: {} }),
        provideRouter([]),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
  });

  function stubSelectSignals() {
    spyOn(store as any, 'selectSignal').and.callFake((_sel: any) => {
      return (() => false) as any;
    });
  }

  it('smoke: creates', () => {
    stubSelectSignals();
    const fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('submit() dispatches login when in sign-in mode', () => {
    stubSelectSignals();
    const fixture = TestBed.createComponent(AuthComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const dispatchSpy = spyOn(store, 'dispatch');

    comp.form.setValue({ name: '', email: 'demo@demo.com', password: 'demo123' });

    comp.submit();

    expect(dispatchSpy).toHaveBeenCalledWith(AuthActions.clearError());
    expect(dispatchSpy).toHaveBeenCalledWith(
      AuthActions.login({ email: 'demo@demo.com', password: 'demo123' })
    );
  });

  it('submit() dispatches register when in sign-up mode', () => {
    stubSelectSignals();
    const fixture = TestBed.createComponent(AuthComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const dispatchSpy = spyOn(store, 'dispatch');

    comp.toggleMode();
    dispatchSpy.calls.reset();

    comp.form.setValue({ name: 'John', email: 'john@doe.com', password: 'secret1' });

    comp.submit();

    expect(dispatchSpy).toHaveBeenCalledWith(AuthActions.clearError());
    expect(dispatchSpy).toHaveBeenCalledWith(
      AuthActions.register({ email: 'john@doe.com', password: 'secret1', name: 'John' })
    );
  });
});

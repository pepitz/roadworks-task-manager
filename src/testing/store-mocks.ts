import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { InjectionToken } from '@angular/core';

export const INITIAL_STATE = new InjectionToken<unknown>('TEST_INITIAL_STATE');

export function withMockStore(initialState: unknown) {
  return [{ provide: INITIAL_STATE, useValue: initialState }, provideMockStore({ initialState })];
}

export function overrideSelector<T>(store: MockStore, selector: any, value: T) {
  const sel = store.overrideSelector(selector, value);
  store.refreshState();
  return sel;
}

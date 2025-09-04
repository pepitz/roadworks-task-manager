import { ComponentFixture } from '@angular/core/testing';

export function byTestId<T>(fixture: ComponentFixture<T>, testId: string): HTMLElement | null {
  return fixture.nativeElement.querySelector(`[data-testid="${testId}"]`);
}

export function allByTestId<T>(fixture: ComponentFixture<T>, testId: string): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll(`[data-testid="${testId}"]`));
}

export function queryText<T>(fixture: ComponentFixture<T>, text: string): HTMLElement | null {
  const nodes = fixture.nativeElement.querySelectorAll('*');
  for (const n of nodes) {
    if ((n.textContent ?? '').trim() === text) return n as HTMLElement;
  }
  return null;
}

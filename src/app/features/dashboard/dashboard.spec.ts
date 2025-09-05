import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { DashboardComponent } from './dashboard';
import { tasksFeature } from '../tasks/data-access/state/task.reducer';
import { overrideTaskSelectors, seedTasksInitialState } from '@testing/test-utils';

describe('DashboardComponent (KPIs)', () => {
  let store: MockStore;
  const initTasksState = seedTasksInitialState();
  let sel: ReturnType<typeof overrideTaskSelectors>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideMockStore({
          initialState: { [tasksFeature.name]: initTasksState },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    sel = overrideTaskSelectors(store);
  });

  it('renders total, overdue, and due-today KPI values', () => {
    sel.setTotal(15);
    sel.setOverdue(4);
    sel.setDueToday(3);
    sel.refresh();

    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="kpi-total"]')?.textContent?.trim()).toBe('15');
    expect(el.querySelector('[data-testid="kpi-overdue"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="kpi-due-today"]')?.textContent?.trim()).toBe('3');
  });

  it('updates KPIs when selectors change', () => {
    sel.setTotal(8);
    sel.setOverdue(2);
    sel.setDueToday(1);
    sel.refresh();

    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    let el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="kpi-total"]')?.textContent?.trim()).toBe('8');
    expect(el.querySelector('[data-testid="kpi-overdue"]')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('[data-testid="kpi-due-today"]')?.textContent?.trim()).toBe('1');

    sel.setTotal(12);
    sel.setOverdue(5);
    sel.setDueToday(0);
    sel.refresh();
    fixture.detectChanges();

    el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="kpi-total"]')?.textContent?.trim()).toBe('12');
    expect(el.querySelector('[data-testid="kpi-overdue"]')?.textContent?.trim()).toBe('5');
    expect(el.querySelector('[data-testid="kpi-due-today"]')?.textContent?.trim()).toBe('0');
  });
});

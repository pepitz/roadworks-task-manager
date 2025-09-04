import { tasksFeature } from './task.reducer';
import { TasksActions } from './task.actions';
import { Task } from '../../../../models/task.model';
import { TaskStatus } from '../../../../models/task-status.enum';
import { TaskPriority } from '../../../../models/task-priority.enum';
import { TaskCategory } from '../../../../models/task-category.enum';

describe('tasks.reducer (entity)', () => {
  const reduce = (state: any, action: any) => tasksFeature.reducer(state, action);

  const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Sample',
    description: '',
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    category: TaskCategory.Inspection,
    dueDate: '2025-09-05',
    ...overrides,
  });

  const getIds = (s: any) => (Array.isArray(s?.ids) ? s.ids : []);
  const getEntity = (s: any, id: number | string) => s?.entities?.[id];

  it('initial state (ids=[], entities={})', () => {
    const s = reduce(undefined, { type: '@@init' });
    expect(getIds(s).length).toBe(0);
    if ('loading' in s) expect(s.loading).toBeFalse();
    if ('error' in s) expect(s.error ?? null).toBeNull();
  });

  it('Load → sets loading true and clears error (if those flags exist)', () => {
    const s = reduce(undefined, TasksActions.load());
    if ('loading' in s) expect(s.loading).toBeTrue();
    if ('error' in s) expect(s.error ?? null).toBeNull();
  });

  it('Load Success → setAll(tasks)', () => {
    const tasks = [makeTask({ id: 1001, title: 'A' }), makeTask({ id: 1002, title: 'B' })];
    const s = reduce(undefined, TasksActions.loadSuccess({ tasks }));
    expect(getIds(s)).toEqual([1001, 1002]);
    expect(getEntity(s, 1002).title).toBe('B');
    if ('loading' in s) expect(s.loading).toBeFalse();
    if ('error' in s) expect(s.error ?? null).toBeNull();
  });

  it('Load Failure → sets error and clears loading (if flags exist)', () => {
    const s = reduce(undefined, TasksActions.loadFailure({ error: 'Oops' }));
    if ('loading' in s) expect(s.loading).toBeFalse();
    if ('error' in s) expect(s.error).toBe('Oops');
  });

  it('Add Success → addOne(task)', () => {
    const base = reduce(undefined, TasksActions.loadSuccess({ tasks: [makeTask({ id: 1 })] }));
    const s = reduce(base, TasksActions.addSuccess({ task: makeTask({ id: 2, title: 'New' }) }));
    expect(getIds(s)).toEqual([1, 2]);
    expect(getEntity(s, 2).title).toBe('New');
  });

  it('Update Success → updateOne/upsertOne(task)', () => {
    const base = reduce(
      undefined,
      TasksActions.loadSuccess({ tasks: [makeTask({ id: 1, title: 'Old' })] })
    );
    const s = reduce(
      base,
      TasksActions.updateSuccess({ task: makeTask({ id: 1, title: 'Updated' }) })
    );
    expect(getIds(s)).toEqual([1]);
    expect(getEntity(s, 1).title).toBe('Updated');
  });

  it('Delete Success > removeOne(id)', () => {
    const base = reduce(
      undefined,
      TasksActions.loadSuccess({ tasks: [makeTask({ id: 1 }), makeTask({ id: 2 })] })
    );
    const s = reduce(base, TasksActions.deleteSuccess({ id: 2 }));
    expect(getIds(s)).toEqual([1]);
    expect(getEntity(s, 2)).toBeUndefined();
  });

  it('ResetAll > clears to empty collection (and resets flags if reducer does)', () => {
    const base = reduce(undefined, TasksActions.loadSuccess({ tasks: [makeTask({ id: 1 })] }));
    const s = reduce(base, TasksActions.resetAll());
    expect(getIds(s).length).toBe(0);
    if ('loading' in s) expect(s.loading).toBeFalse();
    if ('error' in s) expect(s.error ?? null).toBeNull();
  });
});

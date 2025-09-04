import { Task } from '../app/models/task.model';
import { TaskStatus } from '../app/models/task-status.enum';
import { TaskPriority } from '../app/models/task-priority.enum';
import { TaskCategory } from '../app/models/task-category.enum';
import type { AuthUser } from '../app/shared/auth/state/auth.models';

export function authUserFactory(overrides: Partial<AuthUser> = {}): AuthUser {
  const base = { id: 1, email: 'demo@demo.com', name: 'Demo User' } as AuthUser;
  return Object.assign({}, base, overrides) as AuthUser;
}

export function taskFactory(overrides: Partial<Task> = {}): Task {
  const base: Task = {
    id: 1,
    title: 'Sample Task',
    description: 'Sample description',
    status: TaskStatus.Todo,
    priority: TaskPriority.Medium,
    category: TaskCategory.Inspection,
    dueDate: '2025-09-05',
  };
  return { ...base, ...overrides } as Task;
}

export function tasksFactory(count = 3, preset: Partial<Task> = {}): Task[] {
  const list: Task[] = [];
  for (let i = 1; i <= count; i++) {
    list.push(
      taskFactory({
        id: i,
        title: `Task #${i}`,
        ...preset,
      })
    );
  }
  return list;
}

import { http, HttpResponse } from 'msw';
import { TaskStatus } from '../app/models/task-status.enum';
import { TaskPriority } from '../app/models/task-priority.enum';
import { TaskCategory } from '../app/models/task-category.enum';

type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  startDate: string;
  endDate: string;
  dueDate: string;
  description?: string;
};

type TaskCreate = Omit<Task, 'id'>;

const baseUrl = '/api/';

export const handlers = [
  http.post(`${baseUrl}login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === 'demo@demo.com' && body.password === 'demo') {
      return HttpResponse.json(
        { accessToken: 'abc.123', user: { id: '1', email: body.email, name: 'Demo' } },
        { status: 200 }
      );
    }
    return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  }),

  http.post(`${baseUrl}register`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string; name?: string };
    return HttpResponse.json(
      { accessToken: 'new.token', user: { id: '2', email: body.email, name: body.name ?? 'User' } },
      { status: 201 }
    );
  }),

  http.get(`${baseUrl}tasks`, ({ request }) => {
    const auth = request.headers.get('authorization');
    if (!auth || !auth.startsWith('Bearer ')) {
      return HttpResponse.json({ message: 'Missing token' }, { status: 401 });
    }
    const tasks: Task[] = [
      {
        id: 't1',
        title: 'Inspect Bridge A',
        status: TaskStatus.Todo,
        priority: TaskPriority.High,
        category: TaskCategory.Inspection,
        startDate: '2025-09-15',
        endDate: '2025-12-20',
        dueDate: '2025-09-05',
        description: 'Initial inspection and report.',
      },
      {
        id: 't2',
        title: 'Pothole Repair - Zone 4',
        status: TaskStatus.InProgress,
        priority: TaskPriority.Medium,
        category: TaskCategory.Paving,
        startDate: '2025-09-10',
        endDate: '2025-10-15',
        dueDate: '2025-09-12',
        description: 'Cold patch and compaction.',
      },
    ];
    return HttpResponse.json(tasks, { status: 200 });
  }),

  http.post(`${baseUrl}tasks`, async ({ request }) => {
    const auth = request.headers.get('authorization');
    if (!auth || !auth.startsWith('Bearer ')) {
      return HttpResponse.json({ message: 'Missing token' }, { status: 401 });
    }

    const payload = (await request.json()) as unknown;
    if (typeof payload !== 'object' || payload === null) {
      return HttpResponse.json({ message: 'Invalid body' }, { status: 400 });
    }

    const data = payload as TaskCreate;
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `t-${Date.now()}`;
    const task: Task = { id, ...data };

    return HttpResponse.json(task, { status: 201 });
  }),
];

import { TaskStatus } from './task-status.enum';

export interface Task {
  id: number;
  projectId?: number;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate: string;
  updatedAt?: string;
}

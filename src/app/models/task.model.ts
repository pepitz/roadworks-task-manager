import { TaskStatus } from './task-status.enum';
import { TaskCategory } from './task-category.enum';
import { TaskPriority } from './task-priority.enum';

export interface Task {
  id: number;
  projectId?: number;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: string;
  priority?: TaskPriority;
  category?: TaskCategory;
  dueDate: string;
}

import { TaskStatus } from '../../types/task-status.enum';
import { TaskPriority } from '../../types/task-priority.enum';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class TaskResponseDto {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  order: number;
  projectId: string;
  assigneeId: string | null;
  reporterId: string;
  createdAt: Date;
  updatedAt: Date;
  commentsCount?: number;
  assignee?: UserSummaryDto | null;
  reporter?: UserSummaryDto | null;
  project?: { id: string; name: string } | null;
  subtasks?: any[];
  assignmentRequests?: any[];
}

import { Task } from '@/database/entities/task.entity';

export interface ITaskWithCommentCount extends Task {
  commentsCount: number;
}

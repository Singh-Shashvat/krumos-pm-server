import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Project } from './project.entity';
import { User } from './user.entity';
import { Comment } from './comment.entity';
import { ActivityLog } from './activity-log.entity';
import { SubTask } from './subtask.entity';
import { TaskAssignmentRequest } from './task-assignment-request.entity';
import { TaskStatus } from '../../modules/tasks/types/task-status.enum';
import { TaskPriority } from '../../modules/tasks/types/task-priority.enum';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('tasks')
@Index('IDX_TASK_PROJECT_ID', ['projectId'])
@Index('IDX_TASK_ASSIGNEE_ID', ['assigneeId'])
@Index('IDX_TASK_REPORTER_ID', ['reporterId'])
@Index('IDX_TASK_PROJECT_STATUS', ['projectId', 'status'])
export class Task extends AppBaseEntity {
  @Column()
  title: string;

  @Column({ nullable: true, type: 'text' })
  description: string | null;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TO_DO,
  })
  status: TaskStatus;

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority: TaskPriority;

  @Column({ type: 'float', default: 0 })
  order: number;

  @Column({ nullable: true, type: 'timestamptz' })
  dueDate: Date | null;

  @Column()
  projectId: string;

  @Column({ type: 'varchar', nullable: true })
  assigneeId: string | null;

  @Column()
  reporterId: string;

  @ManyToOne(() => Project, (project) => project.tasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => User, (user) => user.assignedTasks, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'assigneeId' })
  assignee: User;

  @ManyToOne(() => User, (user) => user.reportedTasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporterId' })
  reporter: User;

  @OneToMany(() => Comment, (comment) => comment.task)
  comments: Comment[];

  @OneToMany(() => ActivityLog, (log) => log.task)
  activityLogs: ActivityLog[];

  @OneToMany(() => SubTask, (subtask) => subtask.task)
  subtasks: SubTask[];

  @OneToMany(() => TaskAssignmentRequest, (req) => req.task)
  assignmentRequests: TaskAssignmentRequest[];
}

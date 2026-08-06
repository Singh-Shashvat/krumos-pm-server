import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Task } from './task.entity';
import { Project } from './project.entity';
import { User } from './user.entity';
import { RequestStatus } from '../../modules/task-assignment-requests/types/request-status.enum';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('task_assignment_requests')
@Index('IDX_REQUEST_TASK_ID', ['taskId'])
@Index('IDX_REQUEST_PROJECT_ID', ['projectId'])
@Index('IDX_REQUEST_REQUESTER_ID', ['requesterId'])
@Index('IDX_REQUEST_MANAGER_ID', ['managerId'])
export class TaskAssignmentRequest extends AppBaseEntity {
  @Column()
  taskId: string;

  @Column()
  projectId: string;

  @Column()
  requesterId: string;

  @Column()
  managerId: string;

  @Column({
    type: 'enum',
    enum: RequestStatus,
    default: RequestStatus.PENDING,
  })
  status: RequestStatus;

  @ManyToOne(() => Task, (task) => task.assignmentRequests, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'taskId' })
  task: Task;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'requesterId' })
  requester: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'managerId' })
  manager: User;
}

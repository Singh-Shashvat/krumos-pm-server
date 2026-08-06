import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Task } from './task.entity';
import { User } from './user.entity';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('subtasks')
@Index('IDX_SUBTASK_TASK_ID', ['taskId'])
export class SubTask extends AppBaseEntity {
  @Column()
  taskId: string;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'boolean', default: false })
  isCompleted: boolean;

  @ManyToOne(() => Task, (task) => task.subtasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'taskId' })
  task: Task;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'createdBy' })
  creator: User;
}

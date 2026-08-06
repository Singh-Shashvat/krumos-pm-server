import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Task } from './task.entity';
import { User } from './user.entity';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('comments')
@Index('IDX_COMMENT_TASK_ID', ['taskId'])
@Index('IDX_COMMENT_AUTHOR_ID', ['authorId'])
export class Comment extends AppBaseEntity {
  @Column({ type: 'text' })
  text: string;

  @Column()
  taskId: string;

  @Column()
  authorId: string;

  @ManyToOne(() => Task, (task) => task.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'taskId' })
  task: Task;

  @ManyToOne(() => User, (user) => user.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: User;
}

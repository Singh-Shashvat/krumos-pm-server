import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Workspace } from './workspace.entity';
import { User } from './user.entity';
import { Task } from './task.entity';
import { ProjectStatus } from '../../modules/projects/types/project-status.enum';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('projects')
@Index('IDX_PROJECT_WORKSPACE_ID', ['workspaceId'])
export class Project extends AppBaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true, type: 'text' })
  description: string | null;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    default: ProjectStatus.ACTIVE,
  })
  status: ProjectStatus;

  @Column()
  workspaceId: string;

  @Column({ nullable: true })
  creatorId: string | null;

  @Column({ nullable: true, type: 'uuid' })
  managerId: string | null;

  @ManyToOne(() => Workspace, (workspace) => workspace.projects, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'workspaceId' })
  workspace: Workspace;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'managerId' })
  manager: User;

  @OneToMany(() => Task, (task) => task.project)
  tasks: Task[];
}

import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { User } from './user.entity';
import { Workspace } from './workspace.entity';

import { WorkspaceRole } from '../../modules/members/types/workspace-role.enum';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('workspace_members')
@Unique('UNQ_WORKSPACEMEMBER_WORKSPACEID_USERID', ['workspaceId', 'userId'])
export class WorkspaceMember extends AppBaseEntity {
  @Column({
    type: 'enum',
    enum: WorkspaceRole,
    default: WorkspaceRole.MEMBER,
  })
  role: WorkspaceRole;

  @Column()
  userId: string;

  @Column()
  workspaceId: string;

  @ManyToOne(() => User, (user) => user.workspaceMembers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Workspace, (workspace) => workspace.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'workspaceId' })
  workspace: Workspace;
}

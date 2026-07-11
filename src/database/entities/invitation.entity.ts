import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Workspace } from './workspace.entity';
import { User } from './user.entity';
import { WorkspaceRole } from '../../modules/members/types/workspace-role.enum';
import { InvitationStatus } from '../../modules/members/types/invitation-status.enum';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('invitations')
export class Invitation extends AppBaseEntity {
  @Column()
  email: string;

  @Column({
    type: 'enum',
    enum: WorkspaceRole,
    default: WorkspaceRole.MEMBER,
  })
  role: WorkspaceRole;

  @Column({ unique: true })
  token: string;

  @Column()
  workspaceId: string;

  @Column()
  inviterId: string;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({
    type: 'enum',
    enum: InvitationStatus,
    default: InvitationStatus.PENDING,
  })
  status: InvitationStatus;

  @ManyToOne(() => Workspace, (workspace) => workspace.invitations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'workspaceId' })
  workspace: Workspace;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inviterId' })
  inviter: User;
}

import { Entity, Column, OneToMany } from 'typeorm';
import { WorkspaceMember } from './workspace-member.entity';
import { Project } from './project.entity';
import { Invitation } from './invitation.entity';
import { AppBaseEntity } from '../../core/data/entities/appBase.entity';

@Entity('workspaces')
export class Workspace extends AppBaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'varchar', nullable: true })
  logo?: string | null;

  @OneToMany(() => WorkspaceMember, (member) => member.workspace)
  members: WorkspaceMember[];

  @OneToMany(() => Project, (project: Project) => project.workspace)
  projects: Project[];

  @OneToMany(() => Invitation, (invitation: Invitation) => invitation.workspace)
  invitations: Invitation[];
}

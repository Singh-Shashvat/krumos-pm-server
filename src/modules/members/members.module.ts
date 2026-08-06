import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembersService } from './services/members.service';
import { MembersController } from './controllers/members.controller';
import { Workspace } from '../../database/entities/workspace.entity';
import { WorkspaceMember } from '../../database/entities/workspace-member.entity';
import { Invitation } from '../../database/entities/invitation.entity';
import { User } from '../../database/entities/user.entity';
import { WorkspaceMemberRepository } from './repositories/workspace-member.repository';
import { InvitationRepository } from './repositories/invitation.repository';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Workspace, WorkspaceMember, Invitation, User]),
  ],
  controllers: [MembersController],
  providers: [MembersService, WorkspaceMemberRepository, InvitationRepository],
  exports: [MembersService, WorkspaceMemberRepository, InvitationRepository],
})
export class MembersModule {}

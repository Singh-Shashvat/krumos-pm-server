import { WorkspaceMember } from '../../../database/entities/workspace-member.entity';
import { Invitation } from '../../../database/entities/invitation.entity';
import { WorkspaceMemberResponseDto } from '../dto/responses/workspace-member-response.dto';
import { InvitationResponseDto } from '../dto/responses/invitation-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';

export class MemberMapper {
  static toMemberResponseDto(
    member: WorkspaceMember,
  ): WorkspaceMemberResponseDto {
    return {
      id: member.id,
      workspaceId: member.workspaceId,
      userId: member.userId,
      role: member.role,
      active: member.active,
      createdAt: member.createdAt,
      updatedAt: member.updatedAt,
      user: member.user ? UserMapper.toSummaryDto(member.user) : null,
    };
  }

  static toInvitationResponseDto(
    invitation: Invitation,
  ): InvitationResponseDto {
    return {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      token: invitation.token,
      workspaceId: invitation.workspaceId,
      inviterId: invitation.inviterId,
      expiresAt: invitation.expiresAt,
      status: invitation.status,
      active: invitation.active,
      createdAt: invitation.createdAt,
      updatedAt: invitation.updatedAt,
      inviter: invitation.inviter
        ? UserMapper.toSummaryDto(invitation.inviter)
        : null,
    };
  }
}

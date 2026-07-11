import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MembersService } from '../services/members.service';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../types/workspace-role.enum';
import { InviteMemberDto } from '../dto/requests/invite-member.dto';
import { ChangeRoleDto } from '../dto/requests/change-role.dto';
import { AcceptInviteDto } from '../dto/requests/accept-invite.dto';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { UserAuth } from '../../../core/decorators/user-auth.decorator';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { WorkspaceMemberResponseDto } from '../dto/responses/workspace-member-response.dto';
import { InvitationResponseDto } from '../dto/responses/invitation-response.dto';
import { MemberMapper } from '../mappers/member.mapper';

@ApiTags('Workspace Members')
@Controller()
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get('workspaces/:workspaceId/members')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get all members in a workspace' })
  @ApiAppResponse({ type: WorkspaceMemberResponseDto, isArray: true })
  async getMembers(@Param('workspaceId') workspaceId: string) {
    const list = await this.membersService.listMembers(workspaceId);
    const mapped = list.map((l) => MemberMapper.toMemberResponseDto(l));
    return AppResponse.success(mapped);
  }

  @Post('workspaces/:workspaceId/invitations')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Invite a user to the workspace' })
  @ApiAppResponse({ type: InvitationResponseDto, isCreated: true })
  async invite(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: InviteMemberDto,
  ) {
    const invite = await this.membersService.inviteMember(
      workspaceId,
      dto.email,
      dto.role,
    );
    return AppResponse.success(MemberMapper.toInvitationResponseDto(invite));
  }

  @Get('workspaces/:workspaceId/invitations')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Get all pending invitations in a workspace' })
  @ApiAppResponse({ type: InvitationResponseDto, isArray: true })
  async getPendingInvites(@Param('workspaceId') workspaceId: string) {
    const list = await this.membersService.getPendingInvitations(workspaceId);
    const mapped = list.map((l) => MemberMapper.toInvitationResponseDto(l));
    return AppResponse.success(mapped);
  }

  @Delete('workspaces/:workspaceId/invitations/:invitationId')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Revoke a pending workspace invitation' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async revoke(
    @Param('workspaceId') workspaceId: string,
    @Param('invitationId') invitationId: string,
  ) {
    await this.membersService.revokeInvitation(workspaceId, invitationId);
    return AppResponse.success({ message: 'Invitation revoked successfully' });
  }

  @Post('auth/accept-invite')
  @UserAuth()
  @ApiOperation({ summary: 'Accept a workspace invitation' })
  @ApiAppResponse({ type: WorkspaceMemberResponseDto })
  async acceptInvite(@Body() dto: AcceptInviteDto) {
    const result = await this.membersService.acceptInvitation(dto.token);
    return AppResponse.success(MemberMapper.toMemberResponseDto(result.member));
  }

  @Patch('workspaces/:workspaceId/members/:memberId')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Change the role of a workspace member' })
  @ApiAppResponse({ type: WorkspaceMemberResponseDto })
  async changeRole(
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
    @Body() dto: ChangeRoleDto,
  ) {
    const result = await this.membersService.changeMemberRole(
      workspaceId,
      memberId,
      dto.role,
    );
    return AppResponse.success(MemberMapper.toMemberResponseDto(result));
  }

  @Delete('workspaces/:workspaceId/members/:memberId')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Remove a member from the workspace' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async removeMember(
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
  ) {
    await this.membersService.removeMember(workspaceId, memberId);
    return AppResponse.success({ message: 'Member removed from workspace' });
  }
}

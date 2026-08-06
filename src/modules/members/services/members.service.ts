import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  ResourceAlreadyExistsException,
  InsufficientPermissionException,
} from '../../../core/data/exceptions/app.exceptions';
import { DataSource } from 'typeorm';
import { WorkspaceMember } from '../../../database/entities/workspace-member.entity';
import { Invitation } from '../../../database/entities/invitation.entity';
import { WorkspaceRole } from '../types/workspace-role.enum';
import { WorkspaceRepository } from '../../workspaces/repositories/workspace.repository';
import { WorkspaceMemberRepository } from '../repositories/workspace-member.repository';
import { InvitationRepository } from '../repositories/invitation.repository';
import { UserRepository } from '../../users/repositories/user.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';

@Injectable()
export class MembersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly workspaceRepository: WorkspaceRepository,
    private readonly memberRepository: WorkspaceMemberRepository,
    private readonly invitationRepository: InvitationRepository,
    private readonly userRepository: UserRepository,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async listMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    return this.memberRepository.find({
      where: { workspaceId },
      relations: { user: true },
    });
  }

  async inviteMember(
    workspaceId: string,
    email: string,
    role: WorkspaceRole,
  ): Promise<Invitation> {
    const inviterId = this.currentUserService.getUserId();
    const emailTrim = email.trim().toLowerCase();

    // Check if user is already a member
    const targetUser = await this.userRepository.findOne({
      where: { email: emailTrim },
    });
    if (targetUser) {
      const existingMember = await this.memberRepository.findOne({
        where: { userId: targetUser.id, workspaceId },
      });
      if (existingMember) {
        throw new ResourceAlreadyExistsException(emailTrim, 'email');
      }
    }

    // Check if there is already a pending invitation
    const existingInvite = await this.invitationRepository.findOne({
      where: { email: emailTrim, workspaceId, active: true },
    });
    if (existingInvite) {
      throw new ResourceAlreadyExistsException(emailTrim, 'email');
    }

    const invitation = this.invitationRepository.create({
      data: {
        workspaceId,
        email: emailTrim,
        role,
        inviterId,
        token:
          Math.random().toString(36).substring(2, 15) +
          Math.random().toString(36).substring(2, 15),
      },
    });

    return this.invitationRepository.save({ data: invitation });
  }

  async getPendingInvitations(workspaceId: string): Promise<Invitation[]> {
    return this.invitationRepository.find({
      where: { workspaceId },
    });
  }

  async revokeInvitation(
    workspaceId: string,
    invitationId: string,
  ): Promise<void> {
    const invite = await this.invitationRepository.findOne({
      where: { id: invitationId, workspaceId },
    });
    if (!invite) {
      throw new ResourceNotFoundException('Invitation', invitationId);
    }
    invite.active = false;
    await this.invitationRepository.save({ data: invite });
  }

  async acceptInvitation(
    token: string,
  ): Promise<{ member: WorkspaceMember; workspaceId: string }> {
    const userId = this.currentUserService.getUserId();
    const invite = await this.invitationRepository.findOne({
      where: { token },
      relations: { workspace: true },
    });

    if (!invite) {
      throw new ResourceNotFoundException('InvitationToken', token);
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new ResourceNotFoundException('User', userId);
    }

    if (user.email.toLowerCase() !== invite.email.toLowerCase()) {
      throw new InsufficientPermissionException(
        'This invitation was sent to a different email address',
      );
    }

    // Check if already a member
    const existing = await this.memberRepository.findOne({
      where: { userId, workspaceId: invite.workspaceId },
    });
    if (existing) {
      throw new ResourceAlreadyExistsException(user.email, 'email');
    }

    return this.dataSource.transaction(async (manager) => {
      // Create member
      const member = this.memberRepository.create({
        data: {
          workspaceId: invite.workspaceId,
          userId,
          role: invite.role,
        },
        manager,
      });
      const savedMember = await this.memberRepository.save({
        data: member,
        manager,
      });

      // Deactivate invite
      invite.active = false;
      await this.invitationRepository.save({ data: invite, manager });

      return { member: savedMember, workspaceId: invite.workspaceId };
    });
  }

  async changeMemberRole(
    workspaceId: string,
    memberId: string,
    newRole: WorkspaceRole,
  ): Promise<WorkspaceMember> {
    const member = await this.memberRepository.findOne({
      where: { id: memberId, workspaceId },
    });
    if (!member) {
      throw new ResourceNotFoundException('WorkspaceMember', memberId);
    }
    member.role = newRole;
    return this.memberRepository.save({ data: member });
  }

  async removeMember(workspaceId: string, memberId: string): Promise<void> {
    const member = await this.memberRepository.findOne({
      where: { id: memberId, workspaceId },
    });
    if (!member) {
      throw new ResourceNotFoundException('WorkspaceMember', memberId);
    }
    member.active = false;
    await this.memberRepository.save({ data: member });
  }
}

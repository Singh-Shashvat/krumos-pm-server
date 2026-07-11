import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  InsufficientPermissionException,
  InvalidRequestException,
} from '../../../core/data/exceptions/app.exceptions';
import { DataSource } from 'typeorm';
import { Workspace } from '../../../database/entities/workspace.entity';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { WorkspaceRepository } from '../repositories/workspace.repository';
import { WorkspaceMemberRepository } from '../../members/repositories/workspace-member.repository';
import { ProjectRepository } from '../../projects/repositories/project.repository';
import { TaskRepository } from '../../tasks/repositories/task.repository';
import { InvitationRepository } from '../../members/repositories/invitation.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';

@Injectable()
export class WorkspacesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly workspaceRepository: WorkspaceRepository,
    private readonly memberRepository: WorkspaceMemberRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly taskRepository: TaskRepository,
    private readonly invitationRepository: InvitationRepository,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async findByUserId(userId?: string): Promise<Workspace[]> {
    const resolvedUserId = userId || this.currentUserService.getUserId();
    const memberships = await this.memberRepository.find({
      where: { userId: resolvedUserId },
      relations: { workspace: true },
    });
    return memberships
      .map((m) => m.workspace)
      .filter((w) => w.active !== false);
  }

  async findById(workspaceId: string): Promise<Workspace> {
    const workspace = await this.workspaceRepository.findOne({
      where: { id: workspaceId },
    });
    if (!workspace) {
      throw new ResourceNotFoundException('Workspace', workspaceId);
    }
    return workspace;
  }

  async createWorkspace(name: string, userId?: string): Promise<Workspace> {
    const resolvedUserId = userId || this.currentUserService.getUserId();
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    if (!slug) {
      throw new InvalidRequestException('Invalid workspace name');
    }

    // Check unique slug
    const existing = await this.workspaceRepository.findOne({
      where: { slug },
    });
    if (existing) {
      throw new InvalidRequestException(
        'Workspace with a similar name already exists',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      // Create workspace
      const ws = this.workspaceRepository.create({
        data: { name: name.trim(), slug },
        manager,
      });
      const savedWs = await this.workspaceRepository.save({
        data: ws,
        manager,
      });

      // Create admin membership
      const member = this.memberRepository.create({
        data: {
          workspaceId: savedWs.id,
          userId: resolvedUserId,
          role: WorkspaceRole.ADMIN,
        },
        manager,
      });
      await this.memberRepository.save({ data: member, manager });

      return savedWs;
    });
  }

  async updateWorkspace(
    workspaceId: string,
    name: string,
    logo?: string,
  ): Promise<Workspace> {
    const workspace = await this.findById(workspaceId);
    workspace.name = name.trim();
    if (logo !== undefined) {
      workspace.logo = logo || null;
    }
    return this.workspaceRepository.save({ data: workspace });
  }

  async deleteWorkspace(
    workspaceId: string,
    confirmName: string,
  ): Promise<void> {
    const workspace = await this.findById(workspaceId);
    if (workspace.name.toLowerCase() !== confirmName.trim().toLowerCase()) {
      throw new InsufficientPermissionException(
        'Confirmation name does not match workspace name',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      // Deactivate projects
      await this.projectRepository.update({
        where: { workspaceId },
        data: { active: false },
        manager,
      });

      // Deactivate tasks of those projects
      const projects = await this.projectRepository.find({
        where: { workspaceId },
        manager,
      });
      const projectIds = projects.map((p) => p.id);
      if (projectIds.length > 0) {
        for (const pId of projectIds) {
          await this.taskRepository.update({
            where: { projectId: pId },
            data: { active: false },
            manager,
          });
        }
      }

      // Deactivate workspace memberships
      await this.memberRepository.update({
        where: { workspaceId },
        data: { active: false },
        manager,
      });

      // Deactivate invitations
      await this.invitationRepository.update({
        where: { workspaceId },
        data: { active: false },
        manager,
      });

      // Deactivate workspace
      await this.workspaceRepository.update({
        where: workspaceId,
        data: { active: false },
        manager,
      });
    });
  }
}

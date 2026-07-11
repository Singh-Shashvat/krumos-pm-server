import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  ResourceAlreadyExistsException,
  InsufficientPermissionException,
} from '../../../core/data/exceptions/app.exceptions';
import { DataSource } from 'typeorm';
import { Project } from '../../../database/entities/project.entity';
import { ProjectStatus } from '../types/project-status.enum';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { ProjectResponseDto } from '../dto/responses/project-response.dto';
import { ProjectMapper } from '../mappers/project.mapper';
import { EventsGateway } from '../../events/events.gateway';
import { PaginationMetaDto } from '../../../core/data/dto/api-response.dto';
import { ProjectRepository } from '../repositories/project.repository';
import { TaskRepository } from '../../tasks/repositories/task.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly projectRepository: ProjectRepository,
    private readonly taskRepository: TaskRepository,
    private readonly eventsGateway: EventsGateway,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async listProjects(
    workspaceId: string,
    status?: ProjectStatus,
    page?: number,
    limit?: number,
  ): Promise<{ items: ProjectResponseDto[]; meta: PaginationMetaDto }> {
    const pageVal = page ?? 1;
    const limitVal = limit ?? 10;
    const skip = (pageVal - 1) * limitVal;
    const take = limitVal;

    const [projects, total] = await this.projectRepository.findAndCount({
      where: status ? { workspaceId, status } : { workspaceId },
      relations: { creator: true, tasks: true, manager: true },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });

    const items = projects.map((p) => {
      const activeTasksCount = p.tasks
        ? p.tasks.filter((t) => t.status !== 'DONE' && t.active !== false)
            .length
        : 0;
      return ProjectMapper.toResponseDto(p, activeTasksCount);
    });

    const totalPages = Math.ceil(total / limitVal);

    const meta: PaginationMetaDto = {
      page: pageVal,
      limit: limitVal,
      total,
      totalPages,
      hasNextPage: pageVal < totalPages,
      hasPrevPage: pageVal > 1,
    };

    return { items, meta };
  }

  async getProject(workspaceId: string, projectId: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, workspaceId },
      relations: { creator: true, manager: true },
    });

    if (!project) {
      throw new ResourceNotFoundException('Project', projectId);
    }

    return project;
  }

  async createProject(
    workspaceId: string,
    name: string,
    description: string,
    managerId: string,
  ): Promise<Project> {
    const creatorId = this.currentUserService.getUserId();
    const nameTrim = name.trim();
    // Check uniqueness within workspace
    const existing = await this.projectRepository.findOne({
      where: { name: nameTrim, workspaceId },
    });
    if (existing) {
      throw new ResourceAlreadyExistsException(nameTrim, 'name');
    }

    const project = this.projectRepository.create({
      data: {
        name: nameTrim,
        description: description?.trim() || null,
        workspaceId,
        creatorId,
        managerId,
        status: ProjectStatus.ACTIVE,
      },
    });

    const saved = await this.projectRepository.save({ data: project });
    this.eventsGateway.emitProjectCreated(workspaceId, saved);
    return saved;
  }

  async updateProject(
    workspaceId: string,
    projectId: string,
    updates: {
      name?: string;
      description?: string;
      managerId?: string;
    },
  ): Promise<Project> {
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();
    const project = await this.getProject(workspaceId, projectId);

    if (performerRole === WorkspaceRole.MANAGER) {
      if (project.managerId !== performerId) {
        throw new InsufficientPermissionException(
          'Managers can only manage their assigned projects',
        );
      }
      if (
        updates.managerId !== undefined &&
        updates.managerId !== project.managerId
      ) {
        throw new InsufficientPermissionException(
          'Managers cannot change the project manager',
        );
      }
    }

    if (updates.name && updates.name.trim() !== project.name) {
      const nameTrim = updates.name.trim();
      const existing = await this.projectRepository.findOne({
        where: { name: nameTrim, workspaceId },
      });
      if (existing && existing.id !== projectId) {
        throw new ResourceAlreadyExistsException(nameTrim, 'name');
      }
      project.name = nameTrim;
    }

    if (updates.description !== undefined) {
      project.description = updates.description?.trim() || null;
    }

    if (
      updates.managerId !== undefined &&
      performerRole === WorkspaceRole.ADMIN
    ) {
      project.managerId = updates.managerId || null;
    }

    return this.projectRepository.save({ data: project });
  }

  async setProjectStatus(
    workspaceId: string,
    projectId: string,
    status: ProjectStatus,
  ): Promise<Project> {
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();
    const project = await this.getProject(workspaceId, projectId);
    if (
      performerRole === WorkspaceRole.MANAGER &&
      project.managerId !== performerId
    ) {
      throw new InsufficientPermissionException(
        'Managers can only manage their assigned projects',
      );
    }
    project.status = status;
    return this.projectRepository.save({ data: project });
  }

  async deleteProject(
    workspaceId: string,
    projectId: string,
    confirmName: string,
  ): Promise<void> {
    const performerRole = this.currentUserService.getRoleOrFail();
    const project = await this.getProject(workspaceId, projectId);
    if (performerRole !== WorkspaceRole.ADMIN) {
      throw new InsufficientPermissionException(
        'Only workspace admins can delete projects',
      );
    }
    if (project.name.toLowerCase() !== confirmName.trim().toLowerCase()) {
      throw new InsufficientPermissionException(
        'Confirmation name does not match project name',
      );
    }

    // Soft-delete all tasks of the project
    await this.dataSource.transaction(async (manager) => {
      await this.taskRepository.update({
        where: { projectId },
        data: { active: false },
        manager,
      });
      await this.projectRepository.update({
        where: projectId,
        data: { active: false },
        manager,
      });
    });
    this.eventsGateway.emitProjectDeleted(workspaceId, { projectId });
  }
}

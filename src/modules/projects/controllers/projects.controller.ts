import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  BadRequestException,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProjectsService } from '../services/projects.service';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '@/modules/members/types/workspace-role.enum';
import { ProjectStatus } from '../types/project-status.enum';
import { CreateProjectDto } from '../dto/requests/create-project.dto';
import { UpdateProjectDto } from '../dto/requests/update-project.dto';
import { ProjectMapper } from '../mappers/project.mapper';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { ProjectResponseDto } from '../dto/responses/project-response.dto';

@ApiTags('Projects')
@Controller('workspaces/:workspaceId/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'List projects in a workspace' })
  @ApiAppResponse({ type: ProjectResponseDto, isArray: true })
  async list(
    @Param('workspaceId') workspaceId: string,
    @Query('status') status?: ProjectStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const { items, meta } = await this.projectsService.listProjects(
      workspaceId,
      status,
      pageNum,
      limitNum,
    );
    return AppResponse.success(items, meta);
  }

  @Get(':projectId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get details of a single project' })
  @ApiAppResponse({ type: ProjectResponseDto })
  async get(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
  ) {
    const project = await this.projectsService.getProject(
      workspaceId,
      projectId,
    );
    return AppResponse.success(ProjectMapper.toResponseDto(project));
  }

  @Post()
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Create a new project' })
  @ApiAppResponse({ type: ProjectResponseDto, isCreated: true })
  async create(
    @Param('workspaceId') workspaceId: string,
    @Body() createProjectDto: CreateProjectDto,
  ) {
    const project = await this.projectsService.createProject(
      workspaceId,
      createProjectDto.name,
      createProjectDto.description ?? '',
      createProjectDto.managerId,
    );
    return AppResponse.success(ProjectMapper.toResponseDto(project));
  }

  @Patch(':projectId')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Update an existing project' })
  @ApiAppResponse({ type: ProjectResponseDto })
  async update(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    const project = await this.projectsService.updateProject(
      workspaceId,
      projectId,
      {
        name: updateProjectDto.name,
        description: updateProjectDto.description,
        managerId: updateProjectDto.managerId,
      },
    );
    return AppResponse.success(ProjectMapper.toResponseDto(project));
  }

  @Post(':projectId/archive')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Archive a project' })
  @ApiAppResponse({ type: ProjectResponseDto })
  async archive(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
  ) {
    const project = await this.projectsService.setProjectStatus(
      workspaceId,
      projectId,
      ProjectStatus.ARCHIVED,
    );
    return AppResponse.success(ProjectMapper.toResponseDto(project));
  }

  @Post(':projectId/activate')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Activate an archived project' })
  @ApiAppResponse({ type: ProjectResponseDto })
  async activate(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
  ) {
    const project = await this.projectsService.setProjectStatus(
      workspaceId,
      projectId,
      ProjectStatus.ACTIVE,
    );
    return AppResponse.success(ProjectMapper.toResponseDto(project));
  }

  @Delete(':projectId')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Delete a project' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async delete(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
    @Body('confirmName') confirmName: string,
  ) {
    if (!confirmName || typeof confirmName !== 'string') {
      throw new BadRequestException('Project confirmation name is required');
    }
    await this.projectsService.deleteProject(
      workspaceId,
      projectId,
      confirmName,
    );
    return AppResponse.success({ message: 'Project deleted successfully' });
  }
}

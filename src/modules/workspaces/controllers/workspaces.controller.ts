import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WorkspacesService } from '../services/workspaces.service';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { CreateWorkspaceDto } from '../dto/requests/create-workspace.dto';
import { UpdateWorkspaceDto } from '../dto/requests/update-workspace.dto';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { UserAuth } from '../../../core/decorators/user-auth.decorator';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { WorkspaceResponseDto } from '../dto/responses/workspace-response.dto';
import { WorkspaceMapper } from '../mappers/workspace.mapper';

@ApiTags('Workspaces')
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Get()
  @UserAuth()
  @ApiOperation({ summary: 'Get all workspaces for the current user' })
  @ApiAppResponse({ type: WorkspaceResponseDto, isArray: true })
  async getWorkspaces() {
    const list = await this.workspacesService.findByUserId();
    const mapped = list.map((item) => WorkspaceMapper.toResponseDto(item));
    return AppResponse.success(mapped);
  }

  @Post()
  @UserAuth()
  @ApiOperation({ summary: 'Create a new workspace' })
  @ApiAppResponse({ type: WorkspaceResponseDto, isCreated: true })
  async createWorkspace(@Body() createWorkspaceDto: CreateWorkspaceDto) {
    const workspace = await this.workspacesService.createWorkspace(
      createWorkspaceDto.name,
    );
    return AppResponse.success(WorkspaceMapper.toResponseDto(workspace));
  }

  @Patch(':workspaceId')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Update a workspace' })
  @ApiAppResponse({ type: WorkspaceResponseDto })
  async updateWorkspace(
    @Param('workspaceId') workspaceId: string,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
  ) {
    const workspace = await this.workspacesService.updateWorkspace(
      workspaceId,
      updateWorkspaceDto.name,
      updateWorkspaceDto.logo,
    );
    return AppResponse.success(WorkspaceMapper.toResponseDto(workspace));
  }

  @Delete(':workspaceId')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Delete a workspace' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async deleteWorkspace(
    @Param('workspaceId') workspaceId: string,
    @Body('confirmName') confirmName: string,
  ) {
    if (!confirmName || typeof confirmName !== 'string') {
      throw new BadRequestException('Workspace confirmation name is required');
    }
    await this.workspacesService.deleteWorkspace(workspaceId, confirmName);
    return AppResponse.success({ message: 'Workspace deleted successfully' });
  }
}

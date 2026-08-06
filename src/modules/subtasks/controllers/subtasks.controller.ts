import { Controller, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { SubTasksService } from '../services/subtasks.service';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { CreateSubTaskDto } from '../dto/requests/create-subtask.dto';
import { UpdateSubTaskDto } from '../dto/requests/update-subtask.dto';
import { SubTaskResponseDto } from '../dto/responses/subtask-response.dto';
import { SubTaskMapper } from '../mappers/subtask.mapper';

@ApiTags('Subtasks')
@Controller('workspaces/:workspaceId')
export class SubTasksController {
  constructor(private readonly subtasksService: SubTasksService) {}

  @Post('tasks/:taskId/subtasks')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Create a new subtask' })
  @ApiAppResponse({ type: SubTaskResponseDto, isCreated: true })
  async createSubTask(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
    @Body() body: CreateSubTaskDto,
  ) {
    const subtask = await this.subtasksService.createSubTask(
      workspaceId,
      taskId,
      body.title,
    );
    return AppResponse.success(SubTaskMapper.toResponseDto(subtask));
  }

  @Patch('subtasks/:subtaskId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Update a subtask (title or completion status)' })
  @ApiAppResponse({ type: SubTaskResponseDto })
  async updateSubTask(
    @Param('workspaceId') workspaceId: string,
    @Param('subtaskId') subtaskId: string,
    @Body() body: UpdateSubTaskDto,
  ) {
    const subtask = await this.subtasksService.updateSubTask(
      workspaceId,
      subtaskId,
      body,
    );
    return AppResponse.success(SubTaskMapper.toResponseDto(subtask));
  }

  @Delete('subtasks/:subtaskId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Delete a subtask' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async deleteSubTask(
    @Param('workspaceId') workspaceId: string,
    @Param('subtaskId') subtaskId: string,
  ) {
    await this.subtasksService.deleteSubTask(workspaceId, subtaskId);
    return AppResponse.success({ message: 'Subtask deleted successfully' });
  }
}

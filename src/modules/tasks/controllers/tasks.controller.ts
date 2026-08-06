import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TasksService } from '../services/tasks.service';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '@/modules/members/types/workspace-role.enum';
import { TaskPriority } from '../types/task-priority.enum';
import { CreateTaskDto } from '../dto/requests/create-task.dto';
import { UpdateTaskDto } from '../dto/requests/update-task.dto';
import { MoveTaskDto } from '../dto/requests/move-task.dto';
import { TaskMapper } from '../mappers/task.mapper';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { TaskResponseDto } from '../dto/responses/task-response.dto';

@ApiTags('Tasks')
@Controller()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('workspaces/:workspaceId/projects/:projectId/tasks')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'List tasks in a project' })
  @ApiAppResponse({ type: TaskResponseDto, isArray: true })
  async list(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('priority') priority?: TaskPriority,
    @Query('dueFilter') dueFilter?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const { items, meta } = await this.tasksService.listTasks(
      workspaceId,
      projectId,
      { assigneeId, priority, dueFilter },
      pageNum,
      limitNum,
    );
    const mapped = items.map((task) =>
      TaskMapper.toResponseDto(task, task.commentsCount),
    );
    return AppResponse.success(mapped, meta);
  }

  @Get('workspaces/:workspaceId/tasks/:taskId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get details of a single task' })
  @ApiAppResponse({ type: TaskResponseDto })
  async get(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
  ) {
    const task = await this.tasksService.getTask(workspaceId, taskId);
    return AppResponse.success(TaskMapper.toResponseDto(task));
  }

  @Post('workspaces/:workspaceId/projects/:projectId/tasks')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Create a new task in a project' })
  @ApiAppResponse({ type: TaskResponseDto, isCreated: true })
  async create(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    const task = await this.tasksService.createTask(
      workspaceId,
      projectId,
      createTaskDto.title,
      {
        description: createTaskDto.description,
        priority: createTaskDto.priority,
        assigneeId: createTaskDto.assigneeId,
        dueDate: createTaskDto.dueDate,
      },
    );
    return AppResponse.success(TaskMapper.toResponseDto(task));
  }

  @Patch('workspaces/:workspaceId/tasks/:taskId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Update an existing task' })
  @ApiAppResponse({ type: TaskResponseDto })
  async update(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    const task = await this.tasksService.updateTask(
      workspaceId,
      taskId,
      updateTaskDto,
    );
    return AppResponse.success(TaskMapper.toResponseDto(task));
  }

  @Patch('workspaces/:workspaceId/tasks/:taskId/move')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Move a task within columns/statuses' })
  @ApiAppResponse({ type: TaskResponseDto })
  async move(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
    @Body() moveTaskDto: MoveTaskDto,
  ) {
    const task = await this.tasksService.moveTask(
      workspaceId,
      taskId,
      moveTaskDto.status,
      moveTaskDto.order,
    );
    return AppResponse.success(TaskMapper.toResponseDto(task));
  }

  @Delete('workspaces/:workspaceId/tasks/:taskId')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Delete a task' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async delete(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
  ) {
    await this.tasksService.deleteTask(workspaceId, taskId);
    return AppResponse.success({ message: 'Task deleted successfully' });
  }
}

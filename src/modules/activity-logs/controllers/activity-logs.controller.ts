import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import {
  WorkspaceRoles,
  WorkspaceAdminOrManager,
} from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { ActivityLogsService } from '../services/activity-logs.service';
import { TasksService } from '../../tasks/services/tasks.service';
import { AppResponse } from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { ActivityLogResponseDto } from '../dto/responses/activity-log-response.dto';
import { ActivityLogMapper } from '../mappers/activity-log.mapper';

@ApiTags('Activity Logs')
@Controller()
export class ActivityLogsController {
  constructor(
    private readonly activityLogsService: ActivityLogsService,
    private readonly tasksService: TasksService,
  ) {}

  @Get('workspaces/:workspaceId/tasks/:taskId/logs')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get activity logs for a task' })
  @ApiAppResponse({ type: ActivityLogResponseDto, isArray: true })
  async getLogs(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
  ) {
    // Verify task exists and performer is authorized to access it
    await this.tasksService.getTask(workspaceId, taskId);
    const logs = await this.activityLogsService.getActivityLogs(taskId);
    const mapped = logs.map((log) => ActivityLogMapper.toResponseDto(log));
    return AppResponse.success(mapped);
  }

  @Get('workspaces/:workspaceId/activity-logs')
  @WorkspaceAdminOrManager()
  @ApiOperation({ summary: 'Get workspace-wide activity logs' })
  @ApiAppResponse({ type: ActivityLogResponseDto, isArray: true })
  async getWorkspaceLogs(
    @Param('workspaceId') workspaceId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    const result = await this.activityLogsService.getWorkspaceActivityLogs(
      workspaceId,
      pageNum,
      limitNum,
      search,
    );
    const mapped = result.items.map((log) =>
      ActivityLogMapper.toResponseDto(log),
    );
    return AppResponse.success(mapped, result.meta);
  }
}

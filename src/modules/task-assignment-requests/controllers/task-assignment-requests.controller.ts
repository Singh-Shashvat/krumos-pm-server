import { Controller, Get, Post, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { TaskAssignmentRequestsService } from '../services/task-assignment-requests.service';
import { AppResponse } from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { TaskAssignmentRequestResponseDto } from '../dto/responses/task-assignment-request-response.dto';
import { TaskAssignmentRequestMapper } from '../mappers/task-assignment-request.mapper';

@ApiTags('Task Assignment Requests')
@Controller('workspaces/:workspaceId')
export class TaskAssignmentRequestsController {
  constructor(
    private readonly requestsService: TaskAssignmentRequestsService,
  ) {}

  @Post('projects/:projectId/tasks/:taskId/requests')
  @WorkspaceRoles(WorkspaceRole.MEMBER)
  @ApiOperation({ summary: 'Request to be assigned to a task' })
  @ApiAppResponse({ type: TaskAssignmentRequestResponseDto, isCreated: true })
  async createRequest(
    @Param('workspaceId') workspaceId: string,
    @Param('projectId') projectId: string,
    @Param('taskId') taskId: string,
  ) {
    const result = await this.requestsService.createRequest(
      workspaceId,
      projectId,
      taskId,
    );
    return AppResponse.success(
      TaskAssignmentRequestMapper.toResponseDto(result),
    );
  }

  @Get('requests')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'List task assignment requests' })
  @ApiAppResponse({ type: TaskAssignmentRequestResponseDto, isArray: true })
  async listRequests(@Param('workspaceId') workspaceId: string) {
    const list = await this.requestsService.listRequests(workspaceId);
    const mapped = list.map((item) =>
      TaskAssignmentRequestMapper.toResponseDto(item),
    );
    return AppResponse.success(mapped);
  }

  @Post('requests/:requestId/approve')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Approve a task assignment request' })
  @ApiAppResponse({ type: TaskAssignmentRequestResponseDto })
  async approveRequest(
    @Param('workspaceId') workspaceId: string,
    @Param('requestId') requestId: string,
  ) {
    const result = await this.requestsService.approveRequest(
      workspaceId,
      requestId,
    );
    return AppResponse.success(
      TaskAssignmentRequestMapper.toResponseDto(result),
    );
  }

  @Post('requests/:requestId/reject')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({ summary: 'Reject a task assignment request' })
  @ApiAppResponse({ type: TaskAssignmentRequestResponseDto })
  async rejectRequest(
    @Param('workspaceId') workspaceId: string,
    @Param('requestId') requestId: string,
  ) {
    const result = await this.requestsService.rejectRequest(
      workspaceId,
      requestId,
    );
    return AppResponse.success(
      TaskAssignmentRequestMapper.toResponseDto(result),
    );
  }
}

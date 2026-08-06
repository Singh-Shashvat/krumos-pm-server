import { Controller, Get, Post, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { NotificationsService } from '../services/notifications.service';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { NotificationResponseDto } from '../dto/responses/notification-response.dto';
import { NotificationMapper } from '../mappers/notification.mapper';

@ApiTags('Notifications')
@Controller('workspaces/:workspaceId/notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get all notifications in a workspace' })
  @ApiAppResponse({ type: NotificationResponseDto, isArray: true })
  async getNotifications(@Param('workspaceId') workspaceId: string) {
    const list = await this.notificationsService.listNotifications(workspaceId);
    const mapped = list.map((item) => NotificationMapper.toResponseDto(item));
    return AppResponse.success(mapped);
  }

  @Patch(':notificationId/read')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Mark a notification as read' })
  @ApiAppResponse({ type: NotificationResponseDto })
  async read(
    @Param('workspaceId') workspaceId: string,
    @Param('notificationId') notificationId: string,
  ) {
    const notification = await this.notificationsService.markAsRead(
      workspaceId,
      notificationId,
    );
    return AppResponse.success(NotificationMapper.toResponseDto(notification));
  }

  @Post('read-all')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Mark all notifications in the workspace as read' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async readAll(@Param('workspaceId') workspaceId: string) {
    await this.notificationsService.markAllAsRead(workspaceId);
    return AppResponse.success({ message: 'All notifications marked as read' });
  }

  @Post('trigger-reminders')
  @WorkspaceRoles(WorkspaceRole.ADMIN)
  @ApiOperation({
    summary:
      'Trigger sending due task reminders and clean up old notifications',
  })
  @ApiAppResponse({ type: SuccessMessageDto })
  async triggerReminders() {
    await this.notificationsService.runDueRemindersAndCleanup();
    return AppResponse.success({
      message: 'Due reminders and cleanup triggered successfully',
    });
  }
}

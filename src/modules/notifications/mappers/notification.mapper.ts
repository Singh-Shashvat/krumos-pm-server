import { Notification } from '../../../database/entities/notification.entity';
import { NotificationResponseDto } from '../dto/responses/notification-response.dto';

export class NotificationMapper {
  static getNotificationTitle(type: string): string {
    switch (type) {
      case 'TASK_ASSIGNED':
        return 'Task Assigned';
      case 'COMMENT_ADDED':
        return 'New Comment';
      case 'TASK_DUE':
        return 'Task Due Soon';
      case 'INVITATION_RECEIVED':
        return 'Invitation';
      default:
        return type ? type.replace(/_/g, ' ') : 'Notification';
    }
  }

  static toResponseDto(notification: Notification): NotificationResponseDto {
    return {
      id: notification.id,
      message: notification.message,
      type: notification.type,
      title: this.getNotificationTitle(notification.type),
      isRead: notification.isRead,
      userId: notification.userId,
      workspaceId: notification.workspaceId,
      taskId: notification.taskId || null,
      invitationId: notification.invitationId || null,
      active: notification.active,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }
}

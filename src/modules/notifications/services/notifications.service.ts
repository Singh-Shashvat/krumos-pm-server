import { Injectable } from '@nestjs/common';
import { ResourceNotFoundException } from '../../../core/data/exceptions/app.exceptions';
import { LessThan, MoreThanOrEqual } from 'typeorm';
import { Notification } from '../../../database/entities/notification.entity';
import { TaskStatus } from '../../tasks/types/task-status.enum';
import { EventsGateway } from '../../events/events.gateway';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationRepository } from '../repositories/notification.repository';
import { TaskRepository } from '../../tasks/repositories/task.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';
import { NotificationMapper } from '../mappers/notification.mapper';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly taskRepository: TaskRepository,
    private readonly eventsGateway: EventsGateway,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async listNotifications(workspaceId: string): Promise<Notification[]> {
    const userId = this.currentUserService.getUserId();
    return this.notificationRepository.find({
      where: { userId, workspaceId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async markAsRead(
    workspaceId: string,
    notificationId: string,
  ): Promise<Notification> {
    const userId = this.currentUserService.getUserId();
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId, userId, workspaceId },
    });
    if (!notification) {
      throw new ResourceNotFoundException('Notification', notificationId);
    }
    notification.isRead = true;
    const saved = await this.notificationRepository.save({
      data: notification,
    });

    await this.emitUnreadCount(userId, workspaceId);
    return saved;
  }

  async markAllAsRead(workspaceId: string): Promise<void> {
    const userId = this.currentUserService.getUserId();
    await this.notificationRepository.update({
      where: { userId, workspaceId, isRead: false },
      data: { isRead: true },
    });
    await this.emitUnreadCount(userId, workspaceId);
  }

  async emitUnreadCount(
    userId: string,
    workspaceId: string,
    notification?: Notification,
  ) {
    const count = await this.notificationRepository.count({
      where: { userId, workspaceId, isRead: false },
    });
    const notificationDto = notification
      ? NotificationMapper.toResponseDto(notification)
      : null;
    this.eventsGateway.emitNotificationCreated(userId, count, notificationDto);
  }

  async createNotification(
    userId: string,
    workspaceId: string,
    message: string,
    type: string,
    taskId?: string,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      data: {
        userId,
        workspaceId,
        message,
        type,
        taskId,
        isRead: false,
      },
    });
    const saved = await this.notificationRepository.save({
      data: notification,
    });

    await this.emitUnreadCount(userId, workspaceId, saved);
    return saved;
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async runDueRemindersAndCleanup(): Promise<void> {
    // 1. Clean notifications older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    await this.notificationRepository.deleteOldNotifications({
      beforeDate: thirtyDaysAgo,
    });

    // 2. Alert for tasks due tomorrow
    const tomorrowStart = new Date();
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    tomorrowStart.setHours(0, 0, 0, 0);

    const tomorrowEnd = new Date();
    tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
    tomorrowEnd.setHours(23, 59, 59, 999);

    const tasksDueTomorrow = await this.taskRepository.find({
      where: {
        dueDate: LessThan(tomorrowEnd),
      },
      relations: { project: true },
    });

    const activeTasksDueTomorrow = tasksDueTomorrow.filter((task) => {
      if (!task.dueDate) return false;
      const due = new Date(task.dueDate);
      return (
        due >= tomorrowStart &&
        due <= tomorrowEnd &&
        task.status !== TaskStatus.DONE
      );
    });

    for (const task of activeTasksDueTomorrow) {
      if (task.assigneeId) {
        const alreadyNotified = await this.notificationRepository.findOne({
          where: {
            userId: task.assigneeId,
            taskId: task.id,
            type: 'TASK_DUE',
            createdAt: MoreThanOrEqual(
              new Date(Date.now() - 24 * 60 * 60 * 1000),
            ),
          },
        });

        if (!alreadyNotified) {
          const notification = this.notificationRepository.create({
            data: {
              userId: task.assigneeId,
              workspaceId: task.project.workspaceId,
              message: `Task is due tomorrow: ${task.title}`,
              type: 'TASK_DUE',
              taskId: task.id,
              isRead: false,
            },
          });
          const saved = await this.notificationRepository.save({
            data: notification,
          });

          await this.emitUnreadCount(
            task.assigneeId,
            task.project.workspaceId,
            saved,
          );
        }
      }
    }
  }
}

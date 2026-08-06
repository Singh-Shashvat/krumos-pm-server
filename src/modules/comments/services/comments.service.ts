import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  InsufficientPermissionException,
} from '../../../core/data/exceptions/app.exceptions';
import { Comment } from '../../../database/entities/comment.entity';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { TasksService } from '../../tasks/services/tasks.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { ActivityLogsService } from '../../activity-logs/services/activity-logs.service';
import { EventsGateway } from '../../events/events.gateway';
import { CommentRepository } from '../repositories/comment.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentRepository: CommentRepository,
    private readonly tasksService: TasksService,
    private readonly notificationsService: NotificationsService,
    private readonly activityLogsService: ActivityLogsService,
    private readonly eventsGateway: EventsGateway,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async getComments(workspaceId: string, taskId: string): Promise<Comment[]> {
    await this.tasksService.getTask(workspaceId, taskId); // validates task exists in workspace
    return this.commentRepository.find({
      where: { taskId },
      relations: { author: true },
      order: { createdAt: 'ASC' },
    });
  }

  async addComment(
    workspaceId: string,
    taskId: string,
    text: string,
  ): Promise<Comment> {
    const authorId = this.currentUserService.getUserId();
    const task = await this.tasksService.getTask(workspaceId, taskId);
    await this.tasksService.checkProjectActive(task.projectId);

    const comment = this.commentRepository.create({
      data: {
        text: text.trim(),
        taskId,
        authorId,
      },
    });

    const saved = await this.commentRepository.save({ data: comment });

    // Log Activity
    await this.activityLogsService.logActivity(
      taskId,
      authorId,
      'COMMENT_ADDED',
      `Comment posted by author`,
    );

    // Notify assignee and reporter
    const notifyUsers = new Set<string>();
    if (task.assigneeId && task.assigneeId !== authorId) {
      notifyUsers.add(task.assigneeId);
    }
    if (task.reporterId && task.reporterId !== authorId) {
      notifyUsers.add(task.reporterId);
    }

    for (const userId of notifyUsers) {
      await this.notificationsService.createNotification(
        userId,
        workspaceId,
        `New comment added on your task: ${task.title}`,
        'COMMENT_ADDED',
        task.id,
      );
    }

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'COMMENT_ADD',
      taskId,
      comment: saved,
    });

    const result = await this.commentRepository.findOne({
      where: { id: saved.id },
      relations: { author: true },
    });
    if (!result) {
      throw new ResourceNotFoundException('Comment', saved.id);
    }
    return result;
  }

  async editComment(
    workspaceId: string,
    commentId: string,
    text: string,
  ): Promise<Comment> {
    const authorId = this.currentUserService.getUserId();
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });
    if (!comment) {
      throw new ResourceNotFoundException('Comment', commentId);
    }

    const task = await this.tasksService.getTask(workspaceId, comment.taskId);
    await this.tasksService.checkProjectActive(task.projectId);

    if (comment.authorId !== authorId) {
      throw new InsufficientPermissionException(
        'You can only edit your own comments',
      );
    }

    comment.text = text.trim();
    const saved = await this.commentRepository.save({ data: comment });

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'COMMENT_EDIT',
      taskId: task.id,
      comment: saved,
    });

    const result = await this.commentRepository.findOne({
      where: { id: saved.id },
      relations: { author: true },
    });
    if (!result) {
      throw new ResourceNotFoundException('Comment', saved.id);
    }
    return result;
  }

  async deleteComment(workspaceId: string, commentId: string): Promise<void> {
    const userId = this.currentUserService.getUserId();
    const role = this.currentUserService.getRoleOrFail();
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });
    if (!comment) {
      throw new ResourceNotFoundException('Comment', commentId);
    }

    const task = await this.tasksService.getTask(workspaceId, comment.taskId);
    await this.tasksService.checkProjectActive(task.projectId);

    if (role !== WorkspaceRole.ADMIN && comment.authorId !== userId) {
      throw new InsufficientPermissionException(
        'Only admins or the comment author can delete comments',
      );
    }

    await this.commentRepository.remove({ entity: comment });

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'COMMENT_DELETE',
      taskId: task.id,
      commentId,
    });
  }
}

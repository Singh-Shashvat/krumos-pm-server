import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  InsufficientPermissionException,
  InvalidRequestException,
} from '../../../core/data/exceptions/app.exceptions';
import { SubTask } from '../../../database/entities/subtask.entity';
import { Task } from '../../../database/entities/task.entity';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { EventsGateway } from '../../events/events.gateway';
import { ActivityLogsService } from '../../activity-logs/services/activity-logs.service';
import { TasksService } from '../../tasks/services/tasks.service';
import { SubTaskRepository } from '../repositories/subtask.repository';
import { TaskRepository } from '../../tasks/repositories/task.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';

@Injectable()
export class SubTasksService {
  constructor(
    private readonly subtaskRepository: SubTaskRepository,
    private readonly taskRepository: TaskRepository,
    private readonly tasksService: TasksService,
    private readonly eventsGateway: EventsGateway,
    private readonly activityLogsService: ActivityLogsService,
    private readonly currentUserService: CurrentUserService,
  ) {}

  private isAuthorizedForTaskAction(
    task: Task,
    performerId: string,
    performerRole: WorkspaceRole,
  ): boolean {
    if (performerRole === WorkspaceRole.ADMIN) return true;
    if (performerRole === WorkspaceRole.MANAGER) {
      return task.project.managerId === performerId;
    }
    if (performerRole === WorkspaceRole.MEMBER) {
      return task.assigneeId === performerId;
    }
    return false;
  }

  async createSubTask(
    workspaceId: string,
    taskId: string,
    title: string,
  ): Promise<SubTask> {
    const creatorId = this.currentUserService.getUserId();
    const creatorRole = this.currentUserService.getRoleOrFail();

    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: { project: true },
    });

    if (!task || task.project.workspaceId !== workspaceId) {
      throw new ResourceNotFoundException('Task', taskId);
    }

    await this.tasksService.checkProjectActive(task.projectId);

    if (!this.isAuthorizedForTaskAction(task, creatorId, creatorRole)) {
      throw new InsufficientPermissionException(
        'You are not authorized to create subtasks for this task',
      );
    }

    const titleTrim = title.trim();
    if (!titleTrim) {
      throw new InvalidRequestException('Subtask title is required');
    }

    const subtask = this.subtaskRepository.create({
      data: {
        taskId,
        title: titleTrim,
        isCompleted: false,
        createdBy: creatorId,
      },
    });

    const saved = await this.subtaskRepository.save({ data: subtask });

    await this.activityLogsService.logActivity(
      taskId,
      creatorId,
      'SUBTASK_CREATED',
      `Subtask created: "${titleTrim}"`,
    );

    this.eventsGateway.emitTaskUpdated(workspaceId, { type: 'UPDATE', taskId });

    return saved;
  }

  async updateSubTask(
    workspaceId: string,
    subtaskId: string,
    updates: { title?: string; isCompleted?: boolean },
  ): Promise<SubTask> {
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    const subtask = await this.subtaskRepository.findOne({
      where: { id: subtaskId },
      relations: { task: { project: true } },
    });

    if (!subtask || subtask.task.project.workspaceId !== workspaceId) {
      throw new ResourceNotFoundException('Subtask', subtaskId);
    }

    await this.tasksService.checkProjectActive(subtask.task.projectId);

    if (
      !this.isAuthorizedForTaskAction(subtask.task, performerId, performerRole)
    ) {
      throw new InsufficientPermissionException(
        'You are not authorized to update this subtask',
      );
    }

    const oldCompleted = subtask.isCompleted;

    if (updates.title !== undefined) {
      const titleTrim = updates.title.trim();
      if (!titleTrim) {
        throw new InvalidRequestException('Subtask title is required');
      }
      subtask.title = titleTrim;
    }

    if (updates.isCompleted !== undefined) {
      subtask.isCompleted = updates.isCompleted;
    }

    const saved = await this.subtaskRepository.save({ data: subtask });

    if (
      updates.isCompleted !== undefined &&
      oldCompleted !== updates.isCompleted
    ) {
      await this.activityLogsService.logActivity(
        subtask.taskId,
        performerId,
        updates.isCompleted ? 'SUBTASK_COMPLETED' : 'SUBTASK_UNCOMPLETED',
        `Subtask "${subtask.title}" marked as ${updates.isCompleted ? 'completed' : 'incomplete'}`,
      );
    } else if (updates.title !== undefined) {
      await this.activityLogsService.logActivity(
        subtask.taskId,
        performerId,
        'SUBTASK_UPDATED',
        `Subtask title updated to "${subtask.title}"`,
      );
    }

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'UPDATE',
      taskId: subtask.taskId,
    });

    return saved;
  }

  async deleteSubTask(workspaceId: string, subtaskId: string): Promise<void> {
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    const subtask = await this.subtaskRepository.findOne({
      where: { id: subtaskId },
      relations: { task: { project: true } },
    });

    if (!subtask || subtask.task.project.workspaceId !== workspaceId) {
      throw new ResourceNotFoundException('Subtask', subtaskId);
    }

    await this.tasksService.checkProjectActive(subtask.task.projectId);

    if (
      !this.isAuthorizedForTaskAction(subtask.task, performerId, performerRole)
    ) {
      throw new InsufficientPermissionException(
        'You are not authorized to delete this subtask',
      );
    }

    await this.subtaskRepository.remove({ entity: subtask });

    await this.activityLogsService.logActivity(
      subtask.taskId,
      performerId,
      'SUBTASK_DELETED',
      `Subtask deleted: "${subtask.title}"`,
    );

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'UPDATE',
      taskId: subtask.taskId,
    });
  }
}

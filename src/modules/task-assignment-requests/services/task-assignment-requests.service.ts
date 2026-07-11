import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  InsufficientPermissionException,
  InvalidRequestException,
} from '../../../core/data/exceptions/app.exceptions';
import { DataSource } from 'typeorm';
import { TaskAssignmentRequest } from '../../../database/entities/task-assignment-request.entity';
import { RequestStatus } from '../types/request-status.enum';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { EventsGateway } from '../../events/events.gateway';
import { TasksService } from '../../tasks/services/tasks.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { ActivityLogsService } from '../../activity-logs/services/activity-logs.service';
import { TaskAssignmentRequestRepository } from '../repositories/task-assignment-request.repository';
import { TaskRepository } from '../../tasks/repositories/task.repository';
import { ProjectRepository } from '../../projects/repositories/project.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';

@Injectable()
export class TaskAssignmentRequestsService {
  constructor(
    private readonly requestRepository: TaskAssignmentRequestRepository,
    private readonly taskRepository: TaskRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly tasksService: TasksService,
    private readonly notificationsService: NotificationsService,
    private readonly activityLogsService: ActivityLogsService,
    private readonly eventsGateway: EventsGateway,
    private readonly dataSource: DataSource,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async createRequest(
    workspaceId: string,
    projectId: string,
    taskId: string,
  ): Promise<TaskAssignmentRequest> {
    const requesterId = this.currentUserService.getUserId();
    const requesterName = this.currentUserService.getOrFail().name;

    const task = await this.taskRepository.findOne({
      where: { id: taskId, projectId },
      relations: { project: true },
    });

    if (!task || task.project.workspaceId !== workspaceId) {
      throw new ResourceNotFoundException('Task', taskId);
    }

    await this.tasksService.checkProjectActive(projectId);

    if (task.assigneeId !== null) {
      throw new InvalidRequestException('Task is already assigned to a member');
    }

    const pendingRequest = await this.requestRepository.findOne({
      where: { taskId, requesterId, status: RequestStatus.PENDING },
    });

    if (pendingRequest) {
      throw new InvalidRequestException(
        'You already have a pending assignment request for this task',
      );
    }

    if (!task.project.managerId) {
      throw new InvalidRequestException(
        'This project does not have a manager assigned to route the request',
      );
    }

    const request = this.requestRepository.create({
      data: {
        taskId,
        projectId,
        requesterId,
        managerId: task.project.managerId,
        status: RequestStatus.PENDING,
      },
    });

    const saved = await this.requestRepository.save({ data: request });

    // Send notification to project manager
    await this.notificationsService.createNotification(
      task.project.managerId,
      workspaceId,
      `${requesterName} requested assignment for Task ${task.title}`,
      'TASK_REQUEST_CREATED',
      taskId,
    );

    this.eventsGateway.emitTaskUpdated(workspaceId, { type: 'UPDATE', taskId });

    return saved;
  }

  async listRequests(workspaceId: string): Promise<TaskAssignmentRequest[]> {
    const userId = this.currentUserService.getUserId();
    const role = this.currentUserService.getRoleOrFail();

    return this.requestRepository.findRequests({
      workspaceId,
      userId,
      role,
    });
  }

  async approveRequest(
    workspaceId: string,
    requestId: string,
  ): Promise<TaskAssignmentRequest> {
    const managerId = this.currentUserService.getUserId();
    const managerRole = this.currentUserService.getRoleOrFail();

    return this.dataSource.transaction(async (transactionalEntityManager) => {
      const request = await this.requestRepository.findOne({
        where: { id: requestId },
        relations: {
          task: { project: true },
          project: true,
          requester: true,
        },
        manager: transactionalEntityManager,
      });

      if (!request || request.project.workspaceId !== workspaceId) {
        throw new ResourceNotFoundException('TaskAssignmentRequest', requestId);
      }

      await this.tasksService.checkProjectActive(request.projectId);

      if (
        managerRole !== WorkspaceRole.ADMIN &&
        request.managerId !== managerId
      ) {
        throw new InsufficientPermissionException(
          'Only the project manager or admin can approve this request',
        );
      }

      if (request.status !== RequestStatus.PENDING) {
        throw new InvalidRequestException('This request is no longer pending');
      }

      // Assign the task to the requester
      const task = request.task;
      task.assigneeId = request.requesterId;
      await this.taskRepository.save({
        data: task,
        manager: transactionalEntityManager,
      });

      // Approve this request
      request.status = RequestStatus.APPROVED;
      const savedRequest = await this.requestRepository.save({
        data: request,
        manager: transactionalEntityManager,
      });

      // Auto-reject other pending requests for the same task
      const competingRequests = await this.requestRepository.find({
        where: { taskId: request.taskId, status: RequestStatus.PENDING },
        relations: { requester: true },
        manager: transactionalEntityManager,
      });

      for (const comp of competingRequests) {
        if (comp.id !== request.id) {
          comp.status = RequestStatus.REJECTED;
          await this.requestRepository.save({
            data: comp,
            manager: transactionalEntityManager,
          });

          await this.notificationsService.createNotification(
            comp.requesterId,
            workspaceId,
            `Your request for task "${task.title}" has been rejected`,
            'TASK_REQUEST_REJECTED',
            task.id,
          );
        }
      }

      // Log Activity
      await this.activityLogsService.logActivity(
        task.id,
        managerId,
        'TASK_REQUEST_APPROVED',
        `Assignment request approved for ${request.requester.name}`,
      );

      // Notify requester
      await this.notificationsService.createNotification(
        request.requesterId,
        workspaceId,
        `Your request has been approved`,
        'TASK_REQUEST_APPROVED',
        task.id,
      );

      this.eventsGateway.emitTaskUpdated(workspaceId, {
        type: 'UPDATE',
        taskId: task.id,
      });

      return savedRequest;
    });
  }

  async rejectRequest(
    workspaceId: string,
    requestId: string,
  ): Promise<TaskAssignmentRequest> {
    const managerId = this.currentUserService.getUserId();
    const managerRole = this.currentUserService.getRoleOrFail();

    const request = await this.requestRepository.findOne({
      where: { id: requestId },
      relations: { task: { project: true }, project: true, requester: true },
    });

    if (!request || request.project.workspaceId !== workspaceId) {
      throw new ResourceNotFoundException('TaskAssignmentRequest', requestId);
    }

    await this.tasksService.checkProjectActive(request.projectId);

    if (
      managerRole !== WorkspaceRole.ADMIN &&
      request.managerId !== managerId
    ) {
      throw new InsufficientPermissionException(
        'Only the project manager or admin can reject this request',
      );
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new InvalidRequestException('This request is no longer pending');
    }

    request.status = RequestStatus.REJECTED;
    const savedRequest = await this.requestRepository.save({ data: request });

    // Notify requester
    await this.notificationsService.createNotification(
      request.requesterId,
      workspaceId,
      `Your request has been rejected`,
      'TASK_REQUEST_REJECTED',
      request.taskId,
    );

    await this.activityLogsService.logActivity(
      request.taskId,
      managerId,
      'TASK_REQUEST_REJECTED',
      `Assignment request rejected for ${request.requester.name}`,
    );

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'UPDATE',
      taskId: request.taskId,
    });

    return savedRequest;
  }
}

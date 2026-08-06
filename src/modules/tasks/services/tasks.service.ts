import { Injectable } from '@nestjs/common';
import {
  ResourceNotFoundException,
  InsufficientPermissionException,
  InvalidRequestException,
} from '../../../core/data/exceptions/app.exceptions';
import { IsNull, Between, LessThan, Not, FindOptionsWhere } from 'typeorm';
import { Task } from '../../../database/entities/task.entity';
import { Project } from '../../../database/entities/project.entity';
import { TaskStatus } from '../types/task-status.enum';
import { TaskPriority } from '../types/task-priority.enum';
import { ProjectStatus } from '../../projects/types/project-status.enum';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { isPrivileged } from '../../../core/decorators/roles.decorator';
import { EventsGateway } from '../../events/events.gateway';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { ActivityLogsService } from '../../activity-logs/services/activity-logs.service';
import { PaginationMetaDto } from '../../../core/data/dto/api-response.dto';
import { TaskRepository } from '../repositories/task.repository';
import { ProjectRepository } from '../../projects/repositories/project.repository';
import { CommentRepository } from '../../comments/repositories/comment.repository';
import { WorkspaceMemberRepository } from '../../members/repositories/workspace-member.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';
import { ITaskWithCommentCount } from '../types/taskWithCommentCount';

@Injectable()
export class TasksService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly commentRepository: CommentRepository,
    private readonly memberRepository: WorkspaceMemberRepository,
    private readonly notificationsService: NotificationsService,
    private readonly activityLogsService: ActivityLogsService,
    private readonly eventsGateway: EventsGateway,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async checkProjectActive(projectId: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });
    if (!project) {
      throw new ResourceNotFoundException('Project', projectId);
    }
    if (project.status === ProjectStatus.ARCHIVED) {
      throw new InvalidRequestException(
        'Cannot modify tasks in an archived project',
      );
    }
    return project;
  }

  async listTasks(
    workspaceId: string,
    projectId: string,
    queryFilters?: {
      assigneeId?: string;
      priority?: TaskPriority;
      dueFilter?: string;
    },
    page?: number,
    limit?: number,
  ): Promise<{ items: ITaskWithCommentCount[]; meta: PaginationMetaDto }> {
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    const project = await this.projectRepository.findOne({
      where: { id: projectId, workspaceId },
    });
    if (!project) {
      throw new ResourceNotFoundException('Project', projectId);
    }

    if (
      performerRole === WorkspaceRole.MANAGER &&
      project.managerId !== performerId
    ) {
      throw new InsufficientPermissionException(
        'Managers can only view tasks in their assigned projects',
      );
    }

    const whereClause: FindOptionsWhere<Task> = { projectId };

    let assigneeId = queryFilters?.assigneeId;
    if (performerRole === WorkspaceRole.MEMBER) {
      if (assigneeId !== 'unassigned' && assigneeId !== 'null') {
        assigneeId = performerId;
      }
    }

    if (assigneeId) {
      if (assigneeId === 'unassigned' || assigneeId === 'null') {
        whereClause.assigneeId = IsNull();
      } else {
        whereClause.assigneeId = assigneeId;
      }
    }
    if (queryFilters?.priority) {
      whereClause.priority = queryFilters.priority;
    }

    if (queryFilters?.dueFilter === 'today') {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);
      whereClause.dueDate = Between(startOfToday, endOfToday);
    } else if (queryFilters?.dueFilter === 'week') {
      const startOfToday = new Date();
      const endOfWeek = new Date();
      endOfWeek.setDate(startOfToday.getDate() + 7);
      whereClause.dueDate = Between(startOfToday, endOfWeek);
    } else if (queryFilters?.dueFilter === 'overdue') {
      whereClause.dueDate = LessThan(new Date());
      whereClause.status = Not(TaskStatus.DONE);
    }

    const pageVal = page ?? 1;
    const limitVal = limit ?? 10;
    const skip = (pageVal - 1) * limitVal;
    const take = limitVal;

    const [tasks, total] = await this.taskRepository.findAndCount({
      where: whereClause,
      relations: {
        assignee: true,
        reporter: true,
        subtasks: true,
        assignmentRequests: true,
      },
      order: { order: 'ASC', createdAt: 'DESC' },
      skip,
      take,
    });

    const filteredTasks = tasks;

    const taskIds = filteredTasks.map((t) => t.id);
    const commentCountsMap =
      taskIds.length > 0
        ? await this.commentRepository.countCommentsForTasks({ taskIds })
        : {};

    const items = filteredTasks.map((task) => ({
      ...task,
      commentsCount: commentCountsMap[task.id] || 0,
    }));

    const totalPages = Math.ceil(total / limitVal);

    const meta: PaginationMetaDto = {
      page: pageVal,
      limit: limitVal,
      total,
      totalPages,
      hasNextPage: pageVal < totalPages,
      hasPrevPage: pageVal > 1,
    };

    return { items, meta };
  }

  async getTask(workspaceId: string, taskId: string): Promise<Task> {
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: {
        project: true,
        assignee: true,
        reporter: true,
        subtasks: { creator: true },
        assignmentRequests: { requester: true },
      },
    });

    if (!task || task.project.workspaceId !== workspaceId) {
      throw new ResourceNotFoundException('Task', taskId);
    }

    if (
      performerRole === WorkspaceRole.MANAGER &&
      task.project.managerId !== performerId
    ) {
      throw new InsufficientPermissionException(
        'Managers can only access tasks in their assigned projects',
      );
    }

    if (
      !isPrivileged(performerRole) &&
      performerId &&
      task.assigneeId !== null &&
      task.assigneeId !== performerId
    ) {
      throw new InsufficientPermissionException(
        'Members can only access tasks assigned to them',
      );
    }

    return task;
  }

  async createTask(
    workspaceId: string,
    projectId: string,
    title: string,
    data: {
      description?: string;
      priority?: TaskPriority;
      assigneeId?: string;
      dueDate?: Date;
    },
  ): Promise<Task> {
    // Step 1 — Get performer identity and roles
    const creatorId = this.currentUserService.getUserId();
    const creatorRole = this.currentUserService.getRoleOrFail();

    // Step 2 — Perform authorization and check if the project is active
    const project = await this.checkProjectActive(projectId);
    if (
      creatorRole === WorkspaceRole.MANAGER &&
      project.managerId !== creatorId
    ) {
      throw new InsufficientPermissionException(
        'Managers can only create tasks in their assigned projects',
      );
    }

    // Step 3 — Calculate the order for the new task in the target column
    const maxTask = await this.taskRepository.findOne({
      where: { projectId, status: TaskStatus.TO_DO },
      order: { order: 'DESC' },
    });
    const order = maxTask ? maxTask.order + 1000 : 1000;

    // Step 4 — Instantiate and save the new task entity
    const task = this.taskRepository.create({
      data: {
        title: title.trim(),
        description: data.description?.trim() || null,
        status: TaskStatus.TO_DO,
        priority: data.priority || TaskPriority.MEDIUM,
        projectId,
        assigneeId: data.assigneeId || null,
        reporterId: creatorId,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        order,
      },
    });

    const saved = await this.taskRepository.save({ data: task });

    // Step 5 — Log activity entry and emit event update
    await this.activityLogsService.logActivity(
      saved.id,
      creatorId,
      'TASK_CREATED',
      `Task created: "${saved.title}"`,
    );

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'CREATE',
      task: saved,
    });

    return saved;
  }

  async updateTask(
    workspaceId: string,
    taskId: string,
    updates: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      dueDate?: Date;
    },
  ): Promise<Task> {
    // Step 1 — Get performer identity and roles
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    // Step 2 — Verify task exists and validate permissions and project status
    const task = await this.getTask(workspaceId, taskId);
    await this.checkProjectActive(task.projectId);

    if (
      performerRole === WorkspaceRole.MANAGER &&
      task.project.managerId !== performerId
    ) {
      throw new InsufficientPermissionException(
        'Managers can only modify tasks in their assigned projects',
      );
    }

    // Guard: MEMBER can only update status of tasks assigned to them
    if (!isPrivileged(performerRole)) {
      if (task.assigneeId !== performerId) {
        throw new InsufficientPermissionException(
          'Members can only modify tasks assigned to them',
        );
      }

      const hasOtherUpdates =
        (updates.title !== undefined && updates.title !== task.title) ||
        (updates.description !== undefined &&
          updates.description !== task.description) ||
        (updates.priority !== undefined &&
          updates.priority !== task.priority) ||
        (updates.assigneeId !== undefined &&
          updates.assigneeId !== task.assigneeId) ||
        (updates.dueDate !== undefined &&
          (task.dueDate ? new Date(task.dueDate).getTime() : 0) !==
            (updates.dueDate ? new Date(updates.dueDate).getTime() : 0));

      if (hasOtherUpdates) {
        throw new InsufficientPermissionException(
          'Members are only allowed to update the status of their tasks',
        );
      }
    }

    // Step 3 — Capture old task status values for log auditing
    const oldTitle = task.title;
    const oldDesc = task.description;
    const oldStatus = task.status;
    const oldPriority = task.priority;
    const oldAssignee = task.assigneeId;
    const oldDueDate = task.dueDate
      ? new Date(task.dueDate).toISOString()
      : null;

    // Step 4 — Apply request parameter updates to task entity

    if (updates.title && updates.title.trim() !== task.title) {
      task.title = updates.title.trim();
    }

    if (updates.description !== undefined) {
      task.description = updates.description?.trim() || null;
    }

    if (updates.status !== undefined && updates.status !== task.status) {
      task.status = updates.status;
    }

    if (updates.priority !== undefined && updates.priority !== task.priority) {
      task.priority = updates.priority;
    }

    if (
      updates.assigneeId !== undefined &&
      updates.assigneeId !== task.assigneeId
    ) {
      task.assigneeId = updates.assigneeId || null;
    }

    if (updates.dueDate !== undefined) {
      task.dueDate = updates.dueDate ? new Date(updates.dueDate) : null;
    }

    // Step 5 — Save task entity modifications
    const saved = await this.taskRepository.save({ data: task });

    // Step 6 — Generate audit logs and notifications for updated attributes
    if (oldTitle !== saved.title) {
      await this.activityLogsService.logActivity(
        saved.id,
        performerId,
        'TITLE_CHANGED',
        `Title updated to "${saved.title}"`,
        oldTitle,
        saved.title,
      );
    }
    if (oldDesc !== saved.description) {
      await this.activityLogsService.logActivity(
        saved.id,
        performerId,
        'DESCRIPTION_CHANGED',
        'Description was updated',
      );
    }
    if (oldStatus !== saved.status) {
      await this.activityLogsService.logActivity(
        saved.id,
        performerId,
        'STATUS_CHANGED',
        `Status changed to ${saved.status}`,
        oldStatus,
        saved.status,
      );
    }
    if (oldPriority !== saved.priority) {
      await this.activityLogsService.logActivity(
        saved.id,
        performerId,
        'PRIORITY_CHANGED',
        `Priority set to ${saved.priority}`,
        oldPriority,
        saved.priority,
      );
    }
    if (oldAssignee !== saved.assigneeId) {
      await this.activityLogsService.logActivity(
        saved.id,
        performerId,
        'ASSIGNEE_CHANGED',
        saved.assigneeId ? 'Task assignee updated' : 'Task unassigned',
      );
      if (saved.assigneeId && saved.assigneeId !== performerId) {
        await this.notificationsService.createNotification(
          saved.assigneeId,
          workspaceId,
          `You have been assigned to Task: ${saved.title}`,
          'TASK_ASSIGNED',
          saved.id,
        );
      }
    }
    const newDueDate = saved.dueDate
      ? new Date(saved.dueDate).toISOString()
      : null;
    if (oldDueDate !== newDueDate) {
      await this.activityLogsService.logActivity(
        saved.id,
        performerId,
        'DUE_DATE_CHANGED',
        saved.dueDate
          ? `Due date set to ${saved.dueDate.toLocaleDateString()}`
          : 'Due date removed',
      );
    }

    // Step 7 — Emit updated task event via socket gateway
    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'UPDATE',
      task: saved,
    });

    return saved;
  }

  async moveTask(
    workspaceId: string,
    taskId: string,
    status: TaskStatus,
    order: number,
  ): Promise<Task> {
    // Step 1 — Get performer identity and roles
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    // Step 2 — Verify task exists, validate permissions, and check active project status
    const task = await this.getTask(workspaceId, taskId);
    await this.checkProjectActive(task.projectId);

    // Guard: MEMBER can only move tasks assigned to them
    if (!isPrivileged(performerRole) && task.assigneeId !== performerId) {
      throw new InsufficientPermissionException(
        'Members can only move tasks assigned to them',
      );
    }

    // Step 3 — Apply status and order updates to task entity
    const oldStatus = task.status;
    task.status = status;
    task.order = order;

    // Step 4 — Save task updates and emit socket event notifications
    const saved = await this.taskRepository.save({ data: task });

    if (oldStatus !== status) {
      await this.activityLogsService.logActivity(
        task.id,
        performerId,
        'STATUS_CHANGED',
        `Status changed to ${status}`,
        oldStatus,
        status,
      );
    }

    this.eventsGateway.emitTaskUpdated(workspaceId, {
      type: 'MOVE',
      task: saved,
    });

    return this.getTask(workspaceId, saved.id);
  }

  async deleteTask(workspaceId: string, taskId: string): Promise<void> {
    // Step 1 — Get performer identity and roles
    const performerId = this.currentUserService.getUserId();
    const performerRole = this.currentUserService.getRoleOrFail();

    // Step 2 — Retrieve task, check project state, and validate manager permissions
    const task = await this.getTask(workspaceId, taskId);
    await this.checkProjectActive(task.projectId);

    if (
      performerRole === WorkspaceRole.MANAGER &&
      task.project.managerId !== performerId
    ) {
      throw new InsufficientPermissionException(
        'Managers can only delete tasks in their assigned projects',
      );
    }

    // Step 3 — Mark task as inactive (soft-delete) and save
    task.active = false;
    await this.taskRepository.save({ data: task });

    // Step 4 — Emit task deletion socket event
    this.eventsGateway.emitTaskUpdated(workspaceId, { type: 'DELETE', taskId });
  }
}

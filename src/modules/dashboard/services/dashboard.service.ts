import { Injectable } from '@nestjs/common';
import { TaskStatus } from '../../tasks/types/task-status.enum';
import { TaskMapper } from '../../tasks/mappers/task.mapper';
import { DashboardMapper } from '../mappers/dashboard.mapper';
import { TaskRepository } from '../../tasks/repositories/task.repository';
import { ProjectRepository } from '../../projects/repositories/project.repository';
import { ActivityLogRepository } from '../../activity-logs/repositories/activity-log.repository';
import { WorkspaceMemberRepository } from '../../members/repositories/workspace-member.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';
import { DashboardSummaryResponseDto } from '../dto/responses/dashboard-summary-response.dto';
import { DashboardAnalyticsResponseDto } from '../dto/responses/dashboard-analytics-response.dto';

@Injectable()
export class DashboardService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly logRepository: ActivityLogRepository,
    private readonly memberRepository: WorkspaceMemberRepository,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async getDashboardSummary(
    workspaceId: string,
  ): Promise<DashboardSummaryResponseDto> {
    const userId = this.currentUserService.getUserId();
    const role = this.currentUserService.getRoleOrFail();

    // 1. Task Summary Strip
    const taskCounts = await this.taskRepository.getTaskCountsByStatus({
      workspaceId,
      userId,
      role,
    });

    const summaryStrip = {
      TO_DO: 0,
      IN_PROGRESS: 0,
      IN_REVIEW: 0,
      DONE: 0,
    };
    taskCounts.forEach((row) => {
      if (summaryStrip[row.status] !== undefined) {
        summaryStrip[row.status] = parseInt(row.count, 10);
      }
    });

    // 2. My Tasks (assigned to user in workspace, sorted by dueDate)
    const myTasks = await this.taskRepository.find({
      where: {
        assigneeId: userId,
        project: { workspaceId },
      },
      relations: { project: true },
      order: { dueDate: 'ASC', createdAt: 'DESC' },
    });

    // 3. Recent Activity (last 20 logs) - scoped by role
    const recentActivity = await this.logRepository.findRecentActivity({
      workspaceId,
      userId,
      role,
    });

    return {
      summaryStrip,
      myTasks: myTasks.map((task) => TaskMapper.toResponseDto(task)),
      recentActivity: recentActivity.map((log) =>
        DashboardMapper.toRecentActivityDto(log),
      ),
    };
  }

  async getDashboardAnalytics(
    workspaceId: string,
  ): Promise<DashboardAnalyticsResponseDto> {
    // 1. Tasks by Project
    const projects = await this.projectRepository.find({
      where: { workspaceId },
      relations: { tasks: true },
    });

    const tasksByProject = projects.map((p) => {
      const counts = { TO_DO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
      if (p.tasks) {
        p.tasks.forEach((t) => {
          if (counts[t.status] !== undefined) {
            counts[t.status]++;
          }
        });
      }
      return {
        projectId: p.id,
        projectName: p.name,
        ...counts,
      };
    });

    // 2. Team Workload
    const members = await this.memberRepository.find({
      where: { workspaceId },
      relations: { user: true },
    });

    // Start of current week (Monday)
    const startOfWeek = new Date();
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const openCounts = await this.taskRepository.getOpenCounts({
      workspaceId,
      statuses: [
        TaskStatus.TO_DO,
        TaskStatus.IN_PROGRESS,
        TaskStatus.IN_REVIEW,
      ],
    });

    const completedCounts = await this.taskRepository.getCompletedCounts({
      workspaceId,
      startOfWeek,
    });

    const openCountsMap: Record<string, number> = {};
    openCounts.forEach((row) => {
      openCountsMap[row.assigneeId] = parseInt(row.count, 10);
    });

    const completedCountsMap: Record<string, number> = {};
    completedCounts.forEach((row) => {
      completedCountsMap[row.assigneeId] = parseInt(row.count, 10);
    });

    const teamWorkload = members.map((m) => {
      return {
        memberId: m.id,
        userId: m.userId,
        name: m.user?.name || 'Former Member',
        picture: m.user?.picture || '',
        role: m.role,
        openTasksCount: openCountsMap[m.userId] || 0,
        completedThisWeekCount: completedCountsMap[m.userId] || 0,
      };
    });

    return {
      tasksByProject,
      teamWorkload,
    };
  }
}

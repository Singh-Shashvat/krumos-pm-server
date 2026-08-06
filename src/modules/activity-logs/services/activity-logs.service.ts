import { Injectable } from '@nestjs/common';
import { ActivityLog } from '../../../database/entities/activity-log.entity';
import { ActivityLogRepository } from '../repositories/activity-log.repository';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';
import { PaginationMetaDto } from '@/core/data/dto/api-response.dto';

@Injectable()
export class ActivityLogsService {
  constructor(
    private readonly logRepository: ActivityLogRepository,
    private readonly currentUserService: CurrentUserService,
  ) {}

  async logActivity(
    taskId: string,
    performerId: string | undefined,
    eventType: string,
    description: string,
    oldValue?: string,
    newValue?: string,
  ): Promise<ActivityLog> {
    const activeUserId = this.currentUserService.get()?.userId;
    const resolvedPerformerId = performerId || activeUserId || 'SYSTEM';

    const log = this.logRepository.create({
      data: {
        taskId,
        performerId: resolvedPerformerId,
        eventType,
        description,
        oldValue: oldValue || null,
        newValue: newValue || null,
      },
    });
    return this.logRepository.save({ data: log });
  }

  async getActivityLogs(taskId: string): Promise<ActivityLog[]> {
    return this.logRepository.find({
      where: { taskId },
      relations: { performer: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getWorkspaceActivityLogs(
    workspaceId: string,
    page: number = 1,
    limit: number = 20,
    search?: string,
  ): Promise<{ items: ActivityLog[]; meta: PaginationMetaDto }> {
    const [items, total] = await this.logRepository.findWorkspaceActivityLogs({
      workspaceId,
      page,
      limit,
      search,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}

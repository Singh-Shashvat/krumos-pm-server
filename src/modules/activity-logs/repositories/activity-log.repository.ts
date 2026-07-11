import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { ActivityLog } from '../../../database/entities/activity-log.entity';
import {
  IActivityLogFindOneParams,
  IActivityLogFindParams,
  IActivityLogSaveParams,
} from '../types/activityLogRepo.types';
import { isPrivileged } from '../../../core/decorators/roles.decorator';

@Injectable()
export class ActivityLogRepository {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly activityLogRepo: Repository<ActivityLog>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<ActivityLog> {
    return manager ? manager.getRepository(ActivityLog) : this.activityLogRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: IActivityLogFindOneParams): Promise<ActivityLog | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    order,
    manager,
  }: IActivityLogFindParams): Promise<ActivityLog[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
      order,
    });
  }

  async save({ data, manager }: IActivityLogSaveParams): Promise<ActivityLog> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: IActivityLogSaveParams): ActivityLog {
    return this.getRepo(manager).create(data);
  }

  async findWorkspaceActivityLogs({
    workspaceId,
    page = 1,
    limit = 20,
    search,
    manager,
  }: {
    workspaceId: string;
    page?: number;
    limit?: number;
    search?: string;
    manager?: EntityManager;
  }): Promise<[ActivityLog[], number]> {
    const skip = (page - 1) * limit;
    const query = this.getRepo(manager)
      .createQueryBuilder('log')
      .innerJoinAndSelect('log.task', 'task')
      .innerJoinAndSelect('task.project', 'project')
      .leftJoinAndSelect('log.performer', 'performer')
      .where('project.workspaceId = :workspaceId', { workspaceId })
      .andWhere('log.active = true')
      .andWhere('task.active = true')
      .andWhere('project.active = true');

    if (search && search.trim() !== '') {
      const searchPattern = `%${search.trim().toLowerCase()}%`;
      query.andWhere(
        '(LOWER(log.description) LIKE :searchPattern OR LOWER(performer.name) LIKE :searchPattern OR LOWER(task.title) LIKE :searchPattern)',
        { searchPattern },
      );
    }

    return query
      .orderBy('log.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();
  }

  async findRecentActivity({
    workspaceId,
    userId,
    role,
    manager,
  }: {
    workspaceId: string;
    userId: string;
    role: string;
    manager?: EntityManager;
  }): Promise<ActivityLog[]> {
    const repo = this.getRepo(manager);
    if (isPrivileged(role)) {
      return repo.find({
        where: {
          task: { project: { workspaceId } },
        },
        relations: { task: true, performer: true },
        order: { createdAt: 'DESC' },
        take: 20,
      });
    } else {
      return repo
        .createQueryBuilder('log')
        .innerJoinAndSelect('log.task', 'task')
        .innerJoinAndSelect('task.project', 'project')
        .leftJoinAndSelect('log.performer', 'performer')
        .where('project.workspaceId = :workspaceId', { workspaceId })
        .andWhere('log.active = true')
        .andWhere('task.active = true')
        .andWhere('project.active = true')
        .andWhere(
          '(log.performerId = :userId OR task.assigneeId = :userId OR task.reporterId = :userId)',
          { userId },
        )
        .orderBy('log.createdAt', 'DESC')
        .take(20)
        .getMany();
    }
  }
}

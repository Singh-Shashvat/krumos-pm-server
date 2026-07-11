import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Task } from '../../../database/entities/task.entity';
import {
  ITaskFindByIdParams,
  ITaskFindOneParams,
  ITaskFindParams,
  ITaskSaveParams,
  ITaskUpdateParams,
  ITaskCountParams,
} from '../types/taskRepo.types';
import { TaskStatus } from '../types/task-status.enum';
import { isPrivileged } from '../../../core/decorators/roles.decorator';

@Injectable()
export class TaskRepository {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Task> {
    return manager ? manager.getRepository(Task) : this.taskRepo;
  }

  async findById({
    id,
    relations,
    manager,
  }: ITaskFindByIdParams): Promise<Task | null> {
    return this.getRepo(manager).findOne({
      where: { id, active: true },
      relations,
    });
  }

  async findOne({
    where,
    relations,
    order,
    manager,
  }: ITaskFindOneParams): Promise<Task | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
      order,
    });
  }

  async find({
    where,
    relations,
    order,
    skip,
    take,
    manager,
  }: ITaskFindParams): Promise<Task[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
      order,
      skip,
      take,
    });
  }

  async findAndCount({
    where,
    relations,
    order,
    skip,
    take,
    manager,
  }: ITaskFindParams): Promise<[Task[], number]> {
    return this.getRepo(manager).findAndCount({
      where: { ...where, active: true },
      relations,
      order,
      skip,
      take,
    });
  }

  async save({ data, manager }: ITaskSaveParams): Promise<Task> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: ITaskSaveParams): Task {
    return this.getRepo(manager).create(data);
  }

  async update({ where, data, manager }: ITaskUpdateParams): Promise<void> {
    await this.getRepo(manager).update(where, data);
  }

  async count({ where, manager }: ITaskCountParams): Promise<number> {
    return this.getRepo(manager).count({
      where: { ...where, active: true },
    });
  }

  async getTaskCountsByStatus({
    workspaceId,
    userId,
    role,
    manager,
  }: {
    workspaceId: string;
    userId: string;
    role: string;
    manager?: EntityManager;
  }): Promise<{ status: TaskStatus; count: string }[]> {
    const query = this.getRepo(manager)
      .createQueryBuilder('task')
      .innerJoin('task.project', 'project')
      .select('task.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('project.workspaceId = :workspaceId', { workspaceId })
      .andWhere('task.active = true')
      .andWhere('project.active = true');

    if (!isPrivileged(role)) {
      query.andWhere('task.assigneeId = :userId', { userId });
    }

    return query.groupBy('task.status').getRawMany();
  }

  async getOpenCounts({
    workspaceId,
    statuses,
    manager,
  }: {
    workspaceId: string;
    statuses: TaskStatus[];
    manager?: EntityManager;
  }): Promise<{ assigneeId: string; count: string }[]> {
    return this.getRepo(manager)
      .createQueryBuilder('task')
      .innerJoin('task.project', 'project')
      .select('task.assigneeId', 'assigneeId')
      .addSelect('COUNT(*)', 'count')
      .where('project.workspaceId = :workspaceId', { workspaceId })
      .andWhere('task.active = true')
      .andWhere('project.active = true')
      .andWhere('task.status IN (:...statuses)', { statuses })
      .andWhere('task.assigneeId IS NOT NULL')
      .groupBy('task.assigneeId')
      .getRawMany();
  }

  async getCompletedCounts({
    workspaceId,
    startOfWeek,
    manager,
  }: {
    workspaceId: string;
    startOfWeek: Date;
    manager?: EntityManager;
  }): Promise<{ assigneeId: string; count: string }[]> {
    return this.getRepo(manager)
      .createQueryBuilder('task')
      .innerJoin('task.project', 'project')
      .select('task.assigneeId', 'assigneeId')
      .addSelect('COUNT(*)', 'count')
      .where('project.workspaceId = :workspaceId', { workspaceId })
      .andWhere('task.active = true')
      .andWhere('project.active = true')
      .andWhere('task.status = :status', { status: TaskStatus.DONE })
      .andWhere('task.updatedAt >= :startOfWeek', { startOfWeek })
      .andWhere('task.assigneeId IS NOT NULL')
      .groupBy('task.assigneeId')
      .getRawMany();
  }
}

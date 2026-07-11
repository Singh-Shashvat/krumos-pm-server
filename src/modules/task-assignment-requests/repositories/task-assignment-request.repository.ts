import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { TaskAssignmentRequest } from '../../../database/entities/task-assignment-request.entity';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import {
  ITaskAssignmentRequestFindOneParams,
  ITaskAssignmentRequestFindParams,
  ITaskAssignmentRequestSaveParams,
  ITaskAssignmentRequestFindRequestsParams,
} from '../types/taskAssignmentRequestRepo.types';

@Injectable()
export class TaskAssignmentRequestRepository {
  constructor(
    @InjectRepository(TaskAssignmentRequest)
    private readonly requestRepo: Repository<TaskAssignmentRequest>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<TaskAssignmentRequest> {
    return manager
      ? manager.getRepository(TaskAssignmentRequest)
      : this.requestRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: ITaskAssignmentRequestFindOneParams): Promise<TaskAssignmentRequest | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    manager,
  }: ITaskAssignmentRequestFindParams): Promise<TaskAssignmentRequest[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
    });
  }

  async save({
    data,
    manager,
  }: ITaskAssignmentRequestSaveParams): Promise<TaskAssignmentRequest> {
    return this.getRepo(manager).save(data);
  }

  create({
    data,
    manager,
  }: ITaskAssignmentRequestSaveParams): TaskAssignmentRequest {
    return this.getRepo(manager).create(data);
  }

  async findRequests({
    workspaceId,
    userId,
    role,
    manager,
  }: ITaskAssignmentRequestFindRequestsParams): Promise<
    TaskAssignmentRequest[]
  > {
    const repo = this.getRepo(manager);
    const query = repo
      .createQueryBuilder('req')
      .leftJoinAndSelect('req.task', 'task')
      .leftJoinAndSelect('req.project', 'project')
      .leftJoinAndSelect('req.requester', 'requester')
      .leftJoinAndSelect('req.manager', 'manager')
      .where('project.workspaceId = :workspaceId', { workspaceId })
      .andWhere('req.active = true')
      .andWhere('project.active = true')
      .andWhere('task.active = true');

    if (role === WorkspaceRole.MANAGER && userId) {
      query.andWhere('req.managerId = :userId', { userId });
    } else if (role === WorkspaceRole.MEMBER && userId) {
      query.andWhere('req.requesterId = :userId', { userId });
    }

    query.orderBy('req.createdAt', 'DESC');

    return query.getMany();
  }
}

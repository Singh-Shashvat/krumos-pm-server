import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { SubTask } from '../../../database/entities/subtask.entity';
import {
  ISubTaskFindOneParams,
  ISubTaskSaveParams,
} from '../types/subtaskRepo.types';

@Injectable()
export class SubTaskRepository {
  constructor(
    @InjectRepository(SubTask)
    private readonly subtaskRepo: Repository<SubTask>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<SubTask> {
    return manager ? manager.getRepository(SubTask) : this.subtaskRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: ISubTaskFindOneParams): Promise<SubTask | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async save({ data, manager }: ISubTaskSaveParams): Promise<SubTask> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: ISubTaskSaveParams): SubTask {
    return this.getRepo(manager).create(data);
  }

  async remove({
    entity,
    manager,
  }: {
    entity: SubTask;
    manager?: EntityManager;
  }): Promise<SubTask> {
    return this.getRepo(manager).remove(entity);
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Project } from '../../../database/entities/project.entity';
import {
  IProjectFindByIdParams,
  IProjectFindOneParams,
  IProjectFindParams,
  IProjectSaveParams,
  IProjectUpdateParams,
} from '../types/projectRepo.types';

@Injectable()
export class ProjectRepository {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Project> {
    return manager ? manager.getRepository(Project) : this.projectRepo;
  }

  async findById({
    id,
    relations,
    manager,
  }: IProjectFindByIdParams): Promise<Project | null> {
    return this.getRepo(manager).findOne({
      where: { id, active: true },
      relations,
    });
  }

  async findOne({
    where,
    relations,
    manager,
  }: IProjectFindOneParams): Promise<Project | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    order,
    skip,
    take,
    manager,
  }: IProjectFindParams): Promise<Project[]> {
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
  }: IProjectFindParams): Promise<[Project[], number]> {
    return this.getRepo(manager).findAndCount({
      where: { ...where, active: true },
      relations,
      order,
      skip,
      take,
    });
  }

  async save({ data, manager }: IProjectSaveParams): Promise<Project> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: IProjectSaveParams): Project {
    return this.getRepo(manager).create(data);
  }

  async update({ where, data, manager }: IProjectUpdateParams): Promise<void> {
    await this.getRepo(manager).update(where, data);
  }
}

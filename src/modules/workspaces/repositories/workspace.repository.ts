import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Workspace } from '../../../database/entities/workspace.entity';
import {
  IWorkspaceFindByIdParams,
  IWorkspaceFindOneParams,
  IWorkspaceSaveParams,
  IWorkspaceUpdateParams,
} from '../types/workspaceRepo.types';

@Injectable()
export class WorkspaceRepository {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Workspace> {
    return manager ? manager.getRepository(Workspace) : this.workspaceRepo;
  }

  async findById({
    id,
    relations,
    manager,
  }: IWorkspaceFindByIdParams): Promise<Workspace | null> {
    return this.getRepo(manager).findOne({
      where: { id, active: true },
      relations,
    });
  }

  async findOne({
    where,
    relations,
    manager,
  }: IWorkspaceFindOneParams): Promise<Workspace | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async save({ data, manager }: IWorkspaceSaveParams): Promise<Workspace> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: IWorkspaceSaveParams): Workspace {
    return this.getRepo(manager).create(data);
  }

  async update({
    where,
    data,
    manager,
  }: IWorkspaceUpdateParams): Promise<void> {
    await this.getRepo(manager).update(where, data);
  }
}

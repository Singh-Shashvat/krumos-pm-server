import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { WorkspaceMember } from '../../../database/entities/workspace-member.entity';
import {
  IWorkspaceMemberFindOneParams,
  IWorkspaceMemberFindParams,
  IWorkspaceMemberSaveParams,
  IWorkspaceMemberCountParams,
  IWorkspaceMemberDeleteParams,
  IWorkspaceMemberUpdateParams,
} from '../types/workspaceMemberRepo.types';

@Injectable()
export class WorkspaceMemberRepository {
  constructor(
    @InjectRepository(WorkspaceMember)
    private readonly memberRepo: Repository<WorkspaceMember>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<WorkspaceMember> {
    return manager ? manager.getRepository(WorkspaceMember) : this.memberRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: IWorkspaceMemberFindOneParams): Promise<WorkspaceMember | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    manager,
  }: IWorkspaceMemberFindParams): Promise<WorkspaceMember[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
    });
  }

  async save({
    data,
    manager,
  }: IWorkspaceMemberSaveParams): Promise<WorkspaceMember> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: IWorkspaceMemberSaveParams): WorkspaceMember {
    return this.getRepo(manager).create(data);
  }

  async count({
    where,
    manager,
  }: IWorkspaceMemberCountParams): Promise<number> {
    return this.getRepo(manager).count({
      where: { ...where, active: true },
    });
  }

  async delete({
    where,
    manager,
  }: IWorkspaceMemberDeleteParams): Promise<void> {
    await this.getRepo(manager).delete(where);
  }

  async remove({
    entity,
    manager,
  }: {
    entity: WorkspaceMember;
    manager?: EntityManager;
  }): Promise<WorkspaceMember> {
    return this.getRepo(manager).remove(entity);
  }

  async update({
    where,
    data,
    manager,
  }: IWorkspaceMemberUpdateParams): Promise<void> {
    await this.getRepo(manager).update(where, data);
  }
}

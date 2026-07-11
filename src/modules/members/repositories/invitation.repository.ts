import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Invitation } from '../../../database/entities/invitation.entity';
import {
  IInvitationFindOneParams,
  IInvitationFindParams,
  IInvitationSaveParams,
  IInvitationDeleteParams,
  IInvitationUpdateParams,
} from '../types/invitationRepo.types';

@Injectable()
export class InvitationRepository {
  constructor(
    @InjectRepository(Invitation)
    private readonly invitationRepo: Repository<Invitation>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Invitation> {
    return manager ? manager.getRepository(Invitation) : this.invitationRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: IInvitationFindOneParams): Promise<Invitation | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    manager,
  }: IInvitationFindParams): Promise<Invitation[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
    });
  }

  async save({ data, manager }: IInvitationSaveParams): Promise<Invitation> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: IInvitationSaveParams): Invitation {
    return this.getRepo(manager).create(data);
  }

  async delete({ where, manager }: IInvitationDeleteParams): Promise<void> {
    await this.getRepo(manager).delete(where);
  }

  async update({
    where,
    data,
    manager,
  }: IInvitationUpdateParams): Promise<void> {
    await this.getRepo(manager).update(where, data);
  }
}

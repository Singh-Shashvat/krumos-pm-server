import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { User } from '../../../database/entities/user.entity';
import {
  IUserFindByIdParams,
  IUserFindOneParams,
  IUserSaveParams,
} from '../types/userRepo.types';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<User> {
    return manager ? manager.getRepository(User) : this.userRepo;
  }

  async findById({
    id,
    relations,
    manager,
  }: IUserFindByIdParams): Promise<User | null> {
    return this.getRepo(manager).findOne({
      where: { id, active: true },
      relations,
    });
  }

  async findOne({
    where,
    relations,
    manager,
  }: IUserFindOneParams): Promise<User | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async save({ data, manager }: IUserSaveParams): Promise<User> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: IUserSaveParams): User {
    return this.getRepo(manager).create(data);
  }
}

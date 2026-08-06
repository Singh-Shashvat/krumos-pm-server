import { EntityManager, FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { User } from '../../../database/entities/user.entity';

export interface IUserFindByIdParams {
  id: string;
  relations?: FindOptionsRelations<User>;
  manager?: EntityManager;
}

export interface IUserFindOneParams {
  where: FindOptionsWhere<User>;
  relations?: FindOptionsRelations<User>;
  manager?: EntityManager;
}

export interface IUserSaveParams {
  data: Partial<User> | User;
  manager?: EntityManager;
}

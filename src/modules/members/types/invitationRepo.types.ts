import { EntityManager, FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { Invitation } from '../../../database/entities/invitation.entity';

export interface IInvitationFindOneParams {
  where: FindOptionsWhere<Invitation>;
  relations?: FindOptionsRelations<Invitation>;
  manager?: EntityManager;
}

export interface IInvitationFindParams {
  where: FindOptionsWhere<Invitation>;
  relations?: FindOptionsRelations<Invitation>;
  manager?: EntityManager;
}

export interface IInvitationSaveParams {
  data: Partial<Invitation> | Invitation;
  manager?: EntityManager;
}

export interface IInvitationDeleteParams {
  where: FindOptionsWhere<Invitation>;
  manager?: EntityManager;
}

export interface IInvitationUpdateParams {
  where: FindOptionsWhere<Invitation>;
  data: Partial<Invitation>;
  manager?: EntityManager;
}

import { EntityManager, FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { WorkspaceMember } from '../../../database/entities/workspace-member.entity';

export interface IWorkspaceMemberFindOneParams {
  where: FindOptionsWhere<WorkspaceMember>;
  relations?: FindOptionsRelations<WorkspaceMember>;
  manager?: EntityManager;
}

export interface IWorkspaceMemberFindParams {
  where: FindOptionsWhere<WorkspaceMember>;
  relations?: FindOptionsRelations<WorkspaceMember>;
  manager?: EntityManager;
}

export interface IWorkspaceMemberSaveParams {
  data: Partial<WorkspaceMember> | WorkspaceMember;
  manager?: EntityManager;
}

export interface IWorkspaceMemberCountParams {
  where: FindOptionsWhere<WorkspaceMember>;
  manager?: EntityManager;
}

export interface IWorkspaceMemberDeleteParams {
  where: FindOptionsWhere<WorkspaceMember>;
  manager?: EntityManager;
}

export interface IWorkspaceMemberUpdateParams {
  where: FindOptionsWhere<WorkspaceMember>;
  data: Partial<WorkspaceMember>;
  manager?: EntityManager;
}

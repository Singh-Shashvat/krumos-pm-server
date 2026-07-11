import { EntityManager, FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { Workspace } from '../../../database/entities/workspace.entity';

export interface IWorkspaceFindByIdParams {
  id: string;
  relations?: FindOptionsRelations<Workspace>;
  manager?: EntityManager;
}

export interface IWorkspaceFindOneParams {
  where: FindOptionsWhere<Workspace>;
  relations?: FindOptionsRelations<Workspace>;
  manager?: EntityManager;
}

export interface IWorkspaceSaveParams {
  data: Partial<Workspace> | Workspace;
  manager?: EntityManager;
}

export interface IWorkspaceUpdateParams {
  where: string | string[] | FindOptionsWhere<Workspace>;
  data: Partial<Workspace>;
  manager?: EntityManager;
}

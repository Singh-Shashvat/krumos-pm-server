import {
  EntityManager,
  FindOptionsWhere,
  FindOptionsRelations,
  FindOptionsOrder,
} from 'typeorm';
import { Project } from '../../../database/entities/project.entity';

export interface IProjectFindByIdParams {
  id: string;
  relations?: FindOptionsRelations<Project>;
  manager?: EntityManager;
}

export interface IProjectFindOneParams {
  where: FindOptionsWhere<Project>;
  relations?: FindOptionsRelations<Project>;
  manager?: EntityManager;
}

export interface IProjectFindParams {
  where: FindOptionsWhere<Project>;
  relations?: FindOptionsRelations<Project>;
  order?: FindOptionsOrder<Project>;
  skip?: number;
  take?: number;
  manager?: EntityManager;
}

export interface IProjectSaveParams {
  data: Partial<Project> | Project;
  manager?: EntityManager;
}

export interface IProjectUpdateParams {
  where: string | string[] | FindOptionsWhere<Project>;
  data: Partial<Project>;
  manager?: EntityManager;
}

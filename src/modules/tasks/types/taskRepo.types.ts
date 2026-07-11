import {
  EntityManager,
  FindOptionsWhere,
  FindOptionsRelations,
  FindOptionsOrder,
} from 'typeorm';
import { Task } from '../../../database/entities/task.entity';

export interface ITaskFindByIdParams {
  id: string;
  relations?: FindOptionsRelations<Task>;
  manager?: EntityManager;
}

export interface ITaskFindOneParams {
  where: FindOptionsWhere<Task>;
  relations?: FindOptionsRelations<Task>;
  order?: FindOptionsOrder<Task>;
  manager?: EntityManager;
}

export interface ITaskFindParams {
  where: FindOptionsWhere<Task>;
  relations?: FindOptionsRelations<Task>;
  order?: FindOptionsOrder<Task>;
  skip?: number;
  take?: number;
  manager?: EntityManager;
}

export interface ITaskSaveParams {
  data: Partial<Task> | Task;
  manager?: EntityManager;
}

export interface ITaskUpdateParams {
  where: string | string[] | FindOptionsWhere<Task>;
  data: Partial<Task>;
  manager?: EntityManager;
}

export interface ITaskCountParams {
  where: FindOptionsWhere<Task>;
  manager?: EntityManager;
}

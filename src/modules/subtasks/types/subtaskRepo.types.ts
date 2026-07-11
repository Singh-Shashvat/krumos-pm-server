import { EntityManager, FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { SubTask } from '../../../database/entities/subtask.entity';

export interface ISubTaskFindOneParams {
  where: FindOptionsWhere<SubTask>;
  relations?: FindOptionsRelations<SubTask>;
  manager?: EntityManager;
}

export interface ISubTaskSaveParams {
  data: Partial<SubTask> | SubTask;
  manager?: EntityManager;
}

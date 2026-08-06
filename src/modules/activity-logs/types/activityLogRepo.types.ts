import {
  EntityManager,
  FindOptionsWhere,
  FindOptionsRelations,
  FindOptionsOrder,
} from 'typeorm';
import { ActivityLog } from '../../../database/entities/activity-log.entity';

export interface IActivityLogFindOneParams {
  where: FindOptionsWhere<ActivityLog>;
  relations?: FindOptionsRelations<ActivityLog>;
  manager?: EntityManager;
}

export interface IActivityLogFindParams {
  where: FindOptionsWhere<ActivityLog>;
  relations?: FindOptionsRelations<ActivityLog>;
  order?: FindOptionsOrder<ActivityLog>;
  manager?: EntityManager;
}

export interface IActivityLogSaveParams {
  data: Partial<ActivityLog> | ActivityLog;
  manager?: EntityManager;
}

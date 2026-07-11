import {
  EntityManager,
  FindOptionsWhere,
  FindOptionsRelations,
  FindOptionsOrder,
} from 'typeorm';
import { Notification } from '../../../database/entities/notification.entity';

export interface INotificationFindOneParams {
  where: FindOptionsWhere<Notification>;
  relations?: FindOptionsRelations<Notification>;
  manager?: EntityManager;
}

export interface INotificationFindParams {
  where: FindOptionsWhere<Notification>;
  relations?: FindOptionsRelations<Notification>;
  order?: FindOptionsOrder<Notification>;
  skip?: number;
  take?: number;
  manager?: EntityManager;
}

export interface INotificationSaveParams {
  data: Partial<Notification> | Notification;
  manager?: EntityManager;
}

export interface INotificationUpdateParams {
  where: FindOptionsWhere<Notification>;
  data: Partial<Notification>;
  manager?: EntityManager;
}

export interface INotificationCountParams {
  where: FindOptionsWhere<Notification>;
  manager?: EntityManager;
}

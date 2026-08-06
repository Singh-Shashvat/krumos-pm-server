import {
  EntityManager,
  FindOptionsWhere,
  FindOptionsRelations,
  FindOptionsOrder,
} from 'typeorm';
import { Comment } from '../../../database/entities/comment.entity';

export interface ICommentFindOneParams {
  where: FindOptionsWhere<Comment>;
  relations?: FindOptionsRelations<Comment>;
  manager?: EntityManager;
}

export interface ICommentFindParams {
  where: FindOptionsWhere<Comment>;
  relations?: FindOptionsRelations<Comment>;
  order?: FindOptionsOrder<Comment>;
  manager?: EntityManager;
}

export interface ICommentSaveParams {
  data: Partial<Comment> | Comment;
  manager?: EntityManager;
}

export interface ICommentCountRow {
  taskId: string;
  count: string;
}

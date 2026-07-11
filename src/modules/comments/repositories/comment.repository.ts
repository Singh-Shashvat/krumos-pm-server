import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Comment } from '../../../database/entities/comment.entity';
import {
  ICommentCountRow,
  ICommentFindOneParams,
  ICommentFindParams,
  ICommentSaveParams,
} from '../types/commentRepo.types';

@Injectable()
export class CommentRepository {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Comment> {
    return manager ? manager.getRepository(Comment) : this.commentRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: ICommentFindOneParams): Promise<Comment | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    order,
    manager,
  }: ICommentFindParams): Promise<Comment[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
      order,
    });
  }

  async save({ data, manager }: ICommentSaveParams): Promise<Comment> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: ICommentSaveParams): Comment {
    return this.getRepo(manager).create(data);
  }

  async remove({
    entity,
    manager,
  }: {
    entity: Comment;
    manager?: EntityManager;
  }): Promise<Comment> {
    return this.getRepo(manager).remove(entity);
  }

  async countCommentsForTasks({
    taskIds,
    manager,
  }: {
    taskIds: string[];
    manager?: EntityManager;
  }): Promise<Record<string, number>> {
    const commentCounts = await this.getRepo(manager)
      .createQueryBuilder('comment')
      .select('comment.taskId', 'taskId')
      .addSelect('COUNT(*)', 'count')
      .where('comment.taskId IN (:...taskIds)', { taskIds })
      .groupBy('comment.taskId')
      .getRawMany<ICommentCountRow>();

    const counts: Record<string, number> = {};
    commentCounts.forEach((row) => {
      counts[row.taskId] = parseInt(row.count, 10);
    });
    return counts;
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Notification } from '../../../database/entities/notification.entity';
import {
  INotificationFindOneParams,
  INotificationFindParams,
  INotificationSaveParams,
  INotificationUpdateParams,
  INotificationCountParams,
} from '../types/notificationRepo.types';

@Injectable()
export class NotificationRepository {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Notification> {
    return manager
      ? manager.getRepository(Notification)
      : this.notificationRepo;
  }

  async findOne({
    where,
    relations,
    manager,
  }: INotificationFindOneParams): Promise<Notification | null> {
    return this.getRepo(manager).findOne({
      where: { ...where, active: true },
      relations,
    });
  }

  async find({
    where,
    relations,
    order,
    skip,
    take,
    manager,
  }: INotificationFindParams): Promise<Notification[]> {
    return this.getRepo(manager).find({
      where: { ...where, active: true },
      relations,
      order,
      skip,
      take,
    });
  }

  async save({
    data,
    manager,
  }: INotificationSaveParams): Promise<Notification> {
    return this.getRepo(manager).save(data);
  }

  create({ data, manager }: INotificationSaveParams): Notification {
    return this.getRepo(manager).create(data);
  }

  async update({
    where,
    data,
    manager,
  }: INotificationUpdateParams): Promise<void> {
    await this.getRepo(manager).update(where, data);
  }

  async count({ where, manager }: INotificationCountParams): Promise<number> {
    return this.getRepo(manager).count({
      where: { ...where, active: true },
    });
  }

  async deleteOldNotifications({
    beforeDate,
    manager,
  }: {
    beforeDate: Date;
    manager?: EntityManager;
  }): Promise<void> {
    await this.getRepo(manager)
      .createQueryBuilder()
      .delete()
      .where('createdAt < :beforeDate', { beforeDate })
      .execute();
  }
}

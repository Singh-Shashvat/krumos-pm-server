import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
  DataSource,
} from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Injectable } from '@nestjs/common';
import { AppBaseEntity } from '../data/entities/appBase.entity';
import {
  CLS_USER_KEY,
  ICurrentUser,
} from '../services/currentUser/currentUser.service';

@Injectable()
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface<AppBaseEntity> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
  ) {
    this.dataSource.subscribers.push(this);
  }

  beforeInsert(event: InsertEvent<AppBaseEntity>) {
    if (event.entity) {
      const user = this.cls.get<ICurrentUser>(CLS_USER_KEY);
      const userId = user?.userId;
      if (userId) {
        event.entity.createdBy = userId;
        event.entity.updatedBy = userId;
      }
    }
  }

  beforeUpdate(event: UpdateEvent<AppBaseEntity>) {
    if (event.entity) {
      const user = this.cls.get<ICurrentUser>(CLS_USER_KEY);
      const userId = user?.userId;
      if (userId) {
        event.entity.updatedBy = userId;
      }
    }
  }
}

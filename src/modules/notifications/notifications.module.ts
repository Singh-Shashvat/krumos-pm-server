import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsService } from './services/notifications.service';
import { NotificationsController } from './controllers/notifications.controller';
import { Notification } from '../../database/entities/notification.entity';
import { Task } from '../../database/entities/task.entity';
import { NotificationRepository } from './repositories/notification.repository';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Notification, Task])],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationRepository],
  exports: [NotificationsService, NotificationRepository],
})
export class NotificationsModule {}

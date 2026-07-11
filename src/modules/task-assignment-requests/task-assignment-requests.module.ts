import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskAssignmentRequest } from '../../database/entities/task-assignment-request.entity';
import { Task } from '../../database/entities/task.entity';
import { Project } from '../../database/entities/project.entity';
import { TaskAssignmentRequestsService } from './services/task-assignment-requests.service';
import { TaskAssignmentRequestsController } from './controllers/task-assignment-requests.controller';
import { TasksModule } from '../tasks/tasks.module';
import { EventsModule } from '../events/events.module';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { TaskAssignmentRequestRepository } from './repositories/task-assignment-request.repository';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([TaskAssignmentRequest, Task, Project]),
    TasksModule,
    EventsModule,
    ActivityLogsModule,
    NotificationsModule,
  ],
  controllers: [TaskAssignmentRequestsController],
  providers: [TaskAssignmentRequestsService, TaskAssignmentRequestRepository],
  exports: [TaskAssignmentRequestsService, TaskAssignmentRequestRepository],
})
export class TaskAssignmentRequestsModule {}

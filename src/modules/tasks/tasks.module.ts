import { Module, Global, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './services/tasks.service';
import { TasksController } from './controllers/tasks.controller';
import { Task } from '../../database/entities/task.entity';
import { Project } from '../../database/entities/project.entity';
import { Comment } from '../../database/entities/comment.entity';
import { WorkspaceMember } from '../../database/entities/workspace-member.entity';
import { NotificationsModule } from '../notifications/notifications.module';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { TaskRepository } from './repositories/task.repository';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Task, Project, Comment, WorkspaceMember]),
    NotificationsModule,
    forwardRef(() => ActivityLogsModule),
  ],
  controllers: [TasksController],
  providers: [TasksService, TaskRepository],
  exports: [TasksService, TaskRepository],
})
export class TasksModule {}

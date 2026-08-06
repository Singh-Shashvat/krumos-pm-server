import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubTask } from '../../database/entities/subtask.entity';
import { Task } from '../../database/entities/task.entity';
import { SubTasksService } from './services/subtasks.service';
import { SubTasksController } from './controllers/subtasks.controller';
import { TasksModule } from '../tasks/tasks.module';
import { EventsModule } from '../events/events.module';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';
import { SubTaskRepository } from './repositories/subtask.repository';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([SubTask, Task]),
    TasksModule,
    EventsModule,
    ActivityLogsModule,
  ],
  controllers: [SubTasksController],
  providers: [SubTasksService, SubTaskRepository],
  exports: [SubTasksService, SubTaskRepository],
})
export class SubTasksModule {}

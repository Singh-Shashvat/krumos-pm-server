import { Module, Global, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityLogsService } from './services/activity-logs.service';
import { ActivityLogsController } from './controllers/activity-logs.controller';
import { ActivityLog } from '../../database/entities/activity-log.entity';
import { TasksModule } from '../tasks/tasks.module';
import { ActivityLogRepository } from './repositories/activity-log.repository';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([ActivityLog]),
    forwardRef(() => TasksModule),
  ],
  controllers: [ActivityLogsController],
  providers: [ActivityLogsService, ActivityLogRepository],
  exports: [ActivityLogsService, ActivityLogRepository],
})
export class ActivityLogsModule {}

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './modules/users/users.module';
import { WorkspacesModule } from './modules/workspaces/workspaces.module';
import { AuthModule } from './modules/auth/auth.module';
import { EventsModule } from './modules/events/events.module';
import { EmailModule } from './modules/email/email.module';
import { MembersModule } from './modules/members/members.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { CommentsModule } from './modules/comments/comments.module';
import { ActivityLogsModule } from './modules/activity-logs/activity-logs.module';
import { SubTasksModule } from './modules/subtasks/subtasks.module';
import { TaskAssignmentRequestsModule } from './modules/task-assignment-requests/task-assignment-requests.module';

import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ClsModule } from 'nestjs-cls';
import { CoreModule } from './core/core.module';
import { JwtAuthGuard } from './core/guards/jwt-auth.guard';
import { WorkspaceRolesGuard } from './core/guards/workspace-roles.guard';

@Module({
  imports: [
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    DatabaseModule,
    CoreModule,
    UsersModule,
    WorkspacesModule,
    AuthModule,
    EventsModule,
    EmailModule,
    MembersModule,
    ProjectsModule,
    TasksModule,
    NotificationsModule,
    DashboardModule,
    CommentsModule,
    ActivityLogsModule,
    SubTasksModule,
    TaskAssignmentRequestsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: WorkspaceRolesGuard,
    },
  ],
})
export class AppModule {}

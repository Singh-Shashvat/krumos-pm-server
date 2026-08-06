import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspacesService } from './services/workspaces.service';
import { WorkspacesController } from './controllers/workspaces.controller';
import { Workspace } from '../../database/entities/workspace.entity';
import { WorkspaceMember } from '../../database/entities/workspace-member.entity';
import { Project } from '../../database/entities/project.entity';
import { Task } from '../../database/entities/task.entity';
import { WorkspaceRepository } from './repositories/workspace.repository';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Workspace, WorkspaceMember, Project, Task]),
  ],
  controllers: [WorkspacesController],
  providers: [WorkspacesService, WorkspaceRepository],
  exports: [WorkspacesService, WorkspaceRepository],
})
export class WorkspacesModule {}

import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsService } from './services/projects.service';
import { ProjectsController } from './controllers/projects.controller';
import { Project } from '../../database/entities/project.entity';
import { Task } from '../../database/entities/task.entity';
import { ProjectRepository } from './repositories/project.repository';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Project, Task])],
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectRepository],
  exports: [ProjectsService, ProjectRepository],
})
export class ProjectsModule {}

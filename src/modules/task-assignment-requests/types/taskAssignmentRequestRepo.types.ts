import { EntityManager, FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { TaskAssignmentRequest } from '../../../database/entities/task-assignment-request.entity';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';

export interface ITaskAssignmentRequestFindOneParams {
  where: FindOptionsWhere<TaskAssignmentRequest>;
  relations?: FindOptionsRelations<TaskAssignmentRequest>;
  manager?: EntityManager;
}

export interface ITaskAssignmentRequestFindParams {
  where: FindOptionsWhere<TaskAssignmentRequest>;
  relations?: FindOptionsRelations<TaskAssignmentRequest>;
  manager?: EntityManager;
}

export interface ITaskAssignmentRequestSaveParams {
  data: Partial<TaskAssignmentRequest> | TaskAssignmentRequest;
  manager?: EntityManager;
}

export interface ITaskAssignmentRequestFindRequestsParams {
  workspaceId: string;
  userId?: string;
  role?: WorkspaceRole;
  manager?: EntityManager;
}

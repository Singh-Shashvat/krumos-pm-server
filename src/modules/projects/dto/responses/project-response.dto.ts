import { ProjectStatus } from '../../types/project-status.enum';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class ProjectResponseDto {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  workspaceId: string;
  creatorId: string | null;
  createdAt: Date;
  updatedAt: Date;
  activeTasksCount?: number;
  creator?: UserSummaryDto | null;
  managerId?: string | null;
  manager?: UserSummaryDto | null;
}

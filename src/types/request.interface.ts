import { WorkspaceRole } from '../modules/members/types/workspace-role.enum';

export interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
    name: string;
    picture?: string;
  };
  workspaceMember: {
    id: string;
    role: WorkspaceRole;
    userId: string;
    workspaceId: string;
  };
}

import { SetMetadata } from '@nestjs/common';
import { WorkspaceRole } from '../../modules/members/types/workspace-role.enum';

export const ROLES_KEY = 'workspace_roles';
export const WorkspaceRoles = (...roles: WorkspaceRole[]) =>
  SetMetadata(ROLES_KEY, roles);

export const WorkspaceAdminOrManager = () =>
  WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER);

export const isPrivileged = (
  role: string | WorkspaceRole | null | undefined,
): boolean => {
  return role === WorkspaceRole.ADMIN || role === WorkspaceRole.MANAGER;
};

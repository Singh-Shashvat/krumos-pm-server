import { IsEnum, IsNotEmpty } from 'class-validator';
import { WorkspaceRole } from '../../types/workspace-role.enum';

export class ChangeRoleDto {
  @IsEnum(WorkspaceRole)
  @IsNotEmpty()
  role: WorkspaceRole;
}

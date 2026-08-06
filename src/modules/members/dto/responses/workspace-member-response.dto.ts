import { ApiProperty } from '@nestjs/swagger';
import { WorkspaceRole } from '../../types/workspace-role.enum';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class WorkspaceMemberResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  workspaceId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ enum: WorkspaceRole })
  role: WorkspaceRole;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  user?: UserSummaryDto | null;
}

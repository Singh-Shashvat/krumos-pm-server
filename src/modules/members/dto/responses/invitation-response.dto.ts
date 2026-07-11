import { ApiProperty } from '@nestjs/swagger';
import { WorkspaceRole } from '../../types/workspace-role.enum';
import { InvitationStatus } from '../../types/invitation-status.enum';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class InvitationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: WorkspaceRole })
  role: WorkspaceRole;

  @ApiProperty()
  token: string;

  @ApiProperty()
  workspaceId: string;

  @ApiProperty()
  inviterId: string;

  @ApiProperty()
  expiresAt: Date;

  @ApiProperty({ enum: InvitationStatus })
  status: InvitationStatus;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  inviter?: UserSummaryDto | null;
}

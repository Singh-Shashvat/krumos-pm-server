import { ApiProperty } from '@nestjs/swagger';
import { RequestStatus } from '../../types/request-status.enum';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class TaskAssignmentRequestResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  taskId: string;

  @ApiProperty()
  projectId: string;

  @ApiProperty()
  requesterId: string;

  @ApiProperty()
  managerId: string;

  @ApiProperty({ enum: RequestStatus })
  status: RequestStatus;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  requester?: UserSummaryDto | null;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  manager?: UserSummaryDto | null;
}

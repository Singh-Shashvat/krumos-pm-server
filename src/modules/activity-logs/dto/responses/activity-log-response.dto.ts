import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class ActivityLogResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  eventType: string;

  @ApiProperty()
  description: string;

  @ApiPropertyOptional({ nullable: true })
  oldValue?: string | null;

  @ApiPropertyOptional({ nullable: true })
  newValue?: string | null;

  @ApiProperty()
  taskId: string;

  @ApiProperty()
  performerId: string;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  performer?: UserSummaryDto | null;
}

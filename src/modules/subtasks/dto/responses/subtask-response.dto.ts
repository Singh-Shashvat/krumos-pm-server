import { ApiProperty } from '@nestjs/swagger';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class SubTaskResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  taskId: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  isCompleted: boolean;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  creator?: UserSummaryDto | null;
}

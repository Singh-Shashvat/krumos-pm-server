import { ApiProperty } from '@nestjs/swagger';
import { UserSummaryDto } from '../../../users/dto/responses/user-summary.dto';

export class CommentResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  text: string;

  @ApiProperty()
  taskId: string;

  @ApiProperty()
  authorId: string;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: UserSummaryDto, required: false, nullable: true })
  author?: UserSummaryDto | null;
}

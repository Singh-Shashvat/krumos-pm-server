import { ApiProperty } from '@nestjs/swagger';

export class UserProfileResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  picture?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  hasWorkspaces: boolean;
}

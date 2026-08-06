import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({
    example: 'This is an updated comment text',
    description: 'Content of the comment',
  })
  @IsNotEmpty()
  @IsString()
  text: string;
}

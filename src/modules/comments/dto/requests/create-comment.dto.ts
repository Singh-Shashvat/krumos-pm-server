import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: 'This is a comment text',
    description: 'Content of the comment',
  })
  @IsNotEmpty()
  @IsString()
  text: string;
}

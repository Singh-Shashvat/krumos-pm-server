import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSubTaskDto {
  @ApiProperty({
    example: 'Create database indexes',
    description: 'Title of the subtask',
  })
  @IsNotEmpty()
  @IsString()
  title: string;
}

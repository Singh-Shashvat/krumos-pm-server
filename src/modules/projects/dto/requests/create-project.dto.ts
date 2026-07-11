import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({ example: 'My Project', description: 'Name of the project' })
  @IsString()
  @IsNotEmpty({ message: 'Project name is required' })
  name: string;

  @ApiProperty({
    example: 'Project description details',
    description: 'Description of the project',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'uuid', description: 'Manager user ID' })
  @IsString()
  @IsNotEmpty({ message: 'Project Manager is required' })
  managerId: string;
}

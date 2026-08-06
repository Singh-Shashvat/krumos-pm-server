import { ApiProperty } from '@nestjs/swagger';

export class TasksByProjectDto {
  @ApiProperty()
  projectId: string;

  @ApiProperty()
  projectName: string;

  @ApiProperty({ example: 0 })
  TO_DO: number;

  @ApiProperty({ example: 0 })
  IN_PROGRESS: number;

  @ApiProperty({ example: 0 })
  IN_REVIEW: number;

  @ApiProperty({ example: 0 })
  DONE: number;
}

export class TeamWorkloadDto {
  @ApiProperty()
  memberId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  picture: string;

  @ApiProperty()
  role: string;

  @ApiProperty({ example: 0 })
  openTasksCount: number;

  @ApiProperty({ example: 0 })
  completedThisWeekCount: number;
}

export class DashboardAnalyticsResponseDto {
  @ApiProperty({ type: [TasksByProjectDto] })
  tasksByProject: TasksByProjectDto[];

  @ApiProperty({ type: [TeamWorkloadDto] })
  teamWorkload: TeamWorkloadDto[];
}

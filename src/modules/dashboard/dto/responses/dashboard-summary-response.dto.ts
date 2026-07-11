import { ApiProperty } from '@nestjs/swagger';
import { TaskResponseDto } from '../../../tasks/dto/responses/task-response.dto';
import { RecentActivityResponseDto } from './recent-activity-response.dto';

export class TaskCountsDto {
  @ApiProperty({ example: 0 })
  TO_DO: number;

  @ApiProperty({ example: 0 })
  IN_PROGRESS: number;

  @ApiProperty({ example: 0 })
  IN_REVIEW: number;

  @ApiProperty({ example: 0 })
  DONE: number;
}

export class DashboardSummaryResponseDto {
  @ApiProperty({ type: TaskCountsDto })
  summaryStrip: TaskCountsDto;

  @ApiProperty({ type: [TaskResponseDto] })
  myTasks: TaskResponseDto[];

  @ApiProperty({ type: [RecentActivityResponseDto] })
  recentActivity: RecentActivityResponseDto[];
}

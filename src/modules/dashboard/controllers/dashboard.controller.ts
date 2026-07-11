import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from '../services/dashboard.service';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { AppResponse } from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { DashboardSummaryResponseDto } from '../dto/responses/dashboard-summary-response.dto';
import { DashboardAnalyticsResponseDto } from '../dto/responses/dashboard-analytics-response.dto';

@ApiTags('Dashboard')
@Controller('workspaces/:workspaceId/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({
    summary:
      'Get workspace dashboard summary (counts, my tasks, and recent activity)',
  })
  @ApiAppResponse({ type: DashboardSummaryResponseDto })
  async getSummary(@Param('workspaceId') workspaceId: string) {
    const summary =
      await this.dashboardService.getDashboardSummary(workspaceId);
    return AppResponse.success(summary);
  }

  @Get('analytics')
  @WorkspaceRoles(WorkspaceRole.ADMIN, WorkspaceRole.MANAGER)
  @ApiOperation({
    summary:
      'Get workspace dashboard analytics (tasks by project and workload counts)',
  })
  @ApiAppResponse({ type: DashboardAnalyticsResponseDto })
  async getAnalytics(@Param('workspaceId') workspaceId: string) {
    const analytics =
      await this.dashboardService.getDashboardAnalytics(workspaceId);
    return AppResponse.success(analytics);
  }
}

import { ActivityLog } from '../../../database/entities/activity-log.entity';
import { ActivityLogResponseDto } from '../dto/responses/activity-log-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';

export class ActivityLogMapper {
  static toResponseDto(log: ActivityLog): ActivityLogResponseDto {
    return {
      id: log.id,
      eventType: log.eventType,
      description: log.description,
      oldValue: log.oldValue || null,
      newValue: log.newValue || null,
      taskId: log.taskId,
      performerId: log.performerId,
      active: log.active,
      createdAt: log.createdAt,
      updatedAt: log.updatedAt,
      performer: log.performer ? UserMapper.toSummaryDto(log.performer) : null,
    };
  }
}

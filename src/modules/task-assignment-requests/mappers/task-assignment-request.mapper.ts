import { TaskAssignmentRequest } from '../../../database/entities/task-assignment-request.entity';
import { TaskAssignmentRequestResponseDto } from '../dto/responses/task-assignment-request-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';

export class TaskAssignmentRequestMapper {
  static toResponseDto(
    req: TaskAssignmentRequest,
  ): TaskAssignmentRequestResponseDto {
    return {
      id: req.id,
      taskId: req.taskId,
      projectId: req.projectId,
      requesterId: req.requesterId,
      managerId: req.managerId,
      status: req.status,
      active: req.active,
      createdAt: req.createdAt,
      updatedAt: req.updatedAt,
      requester: req.requester ? UserMapper.toSummaryDto(req.requester) : null,
      manager: req.manager ? UserMapper.toSummaryDto(req.manager) : null,
    };
  }
}

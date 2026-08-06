import { SubTask } from '../../../database/entities/subtask.entity';
import { SubTaskResponseDto } from '../dto/responses/subtask-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';

export class SubTaskMapper {
  static toResponseDto(subtask: SubTask): SubTaskResponseDto {
    return {
      id: subtask.id,
      taskId: subtask.taskId,
      title: subtask.title,
      isCompleted: subtask.isCompleted,
      active: subtask.active,
      createdAt: subtask.createdAt,
      updatedAt: subtask.updatedAt,
      creator: subtask.creator
        ? UserMapper.toSummaryDto(subtask.creator)
        : null,
    };
  }
}

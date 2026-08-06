import { Task } from '../../../database/entities/task.entity';
import { TaskResponseDto } from '../dto/responses/task-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';

export class TaskMapper {
  static toResponseDto(task: Task, commentsCount?: number): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      order: task.order,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      reporterId: task.reporterId,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      commentsCount,
      assignee: task.assignee ? UserMapper.toSummaryDto(task.assignee) : null,
      reporter: task.reporter ? UserMapper.toSummaryDto(task.reporter) : null,
      project: task.project
        ? { id: task.project.id, name: task.project.name }
        : null,
      subtasks: task.subtasks
        ? task.subtasks.map((st) => ({
            id: st.id,
            taskId: st.taskId,
            title: st.title,
            isCompleted: st.isCompleted,
            createdBy: st.createdBy,
            createdAt: st.createdAt,
            creator: st.creator ? UserMapper.toSummaryDto(st.creator) : null,
          }))
        : [],
      assignmentRequests: task.assignmentRequests
        ? task.assignmentRequests.map((r) => ({
            id: r.id,
            taskId: r.taskId,
            projectId: r.projectId,
            requesterId: r.requesterId,
            managerId: r.managerId,
            status: r.status,
            createdAt: r.createdAt,
            updatedAt: r.updatedAt,
            requester: r.requester
              ? UserMapper.toSummaryDto(r.requester)
              : null,
          }))
        : [],
    };
  }
}

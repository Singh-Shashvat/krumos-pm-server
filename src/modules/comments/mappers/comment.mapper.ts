import { Comment } from '../../../database/entities/comment.entity';
import { CommentResponseDto } from '../dto/responses/comment-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';

export class CommentMapper {
  static toResponseDto(comment: Comment): CommentResponseDto {
    return {
      id: comment.id,
      text: comment.text,
      taskId: comment.taskId,
      authorId: comment.authorId,
      active: comment.active,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      author: comment.author ? UserMapper.toSummaryDto(comment.author) : null,
    };
  }
}

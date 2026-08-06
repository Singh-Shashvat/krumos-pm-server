import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WorkspaceRoles } from '../../../core/decorators/roles.decorator';
import { WorkspaceRole } from '../../members/types/workspace-role.enum';
import { CommentsService } from '../services/comments.service';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { CreateCommentDto } from '../dto/requests/create-comment.dto';
import { UpdateCommentDto } from '../dto/requests/update-comment.dto';
import { CommentResponseDto } from '../dto/responses/comment-response.dto';
import { CommentMapper } from '../mappers/comment.mapper';

@ApiTags('Comments')
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('workspaces/:workspaceId/tasks/:taskId/comments')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get all comments on a task' })
  @ApiAppResponse({ type: CommentResponseDto, isArray: true })
  async getComments(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
  ) {
    const comments = await this.commentsService.getComments(
      workspaceId,
      taskId,
    );
    const mapped = comments.map((comment) =>
      CommentMapper.toResponseDto(comment),
    );
    return AppResponse.success(mapped);
  }

  @Post('workspaces/:workspaceId/tasks/:taskId/comments')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Add a comment to a task' })
  @ApiAppResponse({ type: CommentResponseDto, isCreated: true })
  async addComment(
    @Param('workspaceId') workspaceId: string,
    @Param('taskId') taskId: string,
    @Body() body: CreateCommentDto,
  ) {
    const comment = await this.commentsService.addComment(
      workspaceId,
      taskId,
      body.text,
    );
    return AppResponse.success(CommentMapper.toResponseDto(comment));
  }

  @Patch('workspaces/:workspaceId/comments/:commentId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Edit an existing comment' })
  @ApiAppResponse({ type: CommentResponseDto })
  async editComment(
    @Param('workspaceId') workspaceId: string,
    @Param('commentId') commentId: string,
    @Body() body: UpdateCommentDto,
  ) {
    const comment = await this.commentsService.editComment(
      workspaceId,
      commentId,
      body.text,
    );
    return AppResponse.success(CommentMapper.toResponseDto(comment));
  }

  @Delete('workspaces/:workspaceId/comments/:commentId')
  @WorkspaceRoles(
    WorkspaceRole.ADMIN,
    WorkspaceRole.MANAGER,
    WorkspaceRole.MEMBER,
  )
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiAppResponse({ type: SuccessMessageDto })
  async deleteComment(
    @Param('workspaceId') workspaceId: string,
    @Param('commentId') commentId: string,
  ) {
    await this.commentsService.deleteComment(workspaceId, commentId);
    return AppResponse.success({ message: 'Comment deleted successfully' });
  }
}

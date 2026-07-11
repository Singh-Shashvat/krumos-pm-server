import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { WorkspaceRole } from '../../modules/members/types/workspace-role.enum';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_USER_AUTH_KEY } from '../decorators/user-auth.decorator';
import { WorkspaceRepository } from '../../modules/workspaces/repositories/workspace.repository';
import { WorkspaceMemberRepository } from '../../modules/members/repositories/workspace-member.repository';
import { ClsService } from 'nestjs-cls';
import {
  CLS_USER_KEY,
  ICurrentUser,
} from '../services/currentUser/currentUser.service';
import { AuthenticatedRequest } from './gaurds.type';

@Injectable()
export class WorkspaceRolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly workspaceRepository: WorkspaceRepository,
    private readonly memberRepository: WorkspaceMemberRepository,
    private readonly cls: ClsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const requireUserAuth = this.reflector.getAllAndOverride<boolean>(
      REQUIRE_USER_AUTH_KEY,
      [context.getHandler(), context.getClass()],
    );

    const requiredRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic || requireUserAuth) {
      return true;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;
    if (!user || !user.id) {
      throw new UnauthorizedException(
        'Authentication is required to perform this action',
      );
    }

    // Resolve workspaceId or slug from request context
    const headerWorkspaceId = request.headers?.['x-workspace-id'];
    let workspaceId: string | undefined =
      request.params?.workspaceId ||
      request.query?.workspaceId ||
      request.body?.workspaceId ||
      (Array.isArray(headerWorkspaceId)
        ? headerWorkspaceId[0]
        : headerWorkspaceId);

    const slug =
      request.params?.slug || request.query?.slug || request.body?.slug;

    // Resolve workspaceId via slug if needed
    if (!workspaceId && slug) {
      const ws = await this.workspaceRepository.findOne({
        where: { slug: slug.toLowerCase() },
      });
      if (ws) {
        workspaceId = ws.id;
        request.workspace = ws;
      }
    }

    if (!workspaceId) {
      throw new ForbiddenException(
        'Workspace context (ID or slug) is required for this route',
      );
    }

    // Check membership and role
    const member = await this.memberRepository.findOne({
      where: { userId: user.id, workspaceId },
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this workspace');
    }

    const hasRole = requiredRoles.includes(member.role);
    if (!hasRole) {
      throw new ForbiddenException(
        `Unauthorized. Required role: ${requiredRoles.join(' or ')}`,
      );
    }

    // Attach verified details to request
    request.workspaceMember = member;
    request.workspaceId = workspaceId;

    // Update CLS context
    const clsUser = this.cls.get<ICurrentUser>(CLS_USER_KEY);
    if (clsUser) {
      clsUser.workspaceId = workspaceId;
      clsUser.role = member.role;
      this.cls.set(CLS_USER_KEY, clsUser);
    }

    return true;
  }
}

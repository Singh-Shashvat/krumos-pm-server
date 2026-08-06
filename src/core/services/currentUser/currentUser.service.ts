import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { WorkspaceRole } from '../../../modules/members/types/workspace-role.enum';

export interface ICurrentUser {
  userId: string;
  email: string;
  name: string;
  workspaceId?: string;
  role?: WorkspaceRole;
}

export const CLS_USER_KEY = 'currentUser';

@Injectable()
export class CurrentUserService {
  constructor(private readonly cls: ClsService) {}

  get(): ICurrentUser | undefined {
    return this.cls.get<ICurrentUser>(CLS_USER_KEY);
  }

  getOrFail(): ICurrentUser {
    const user = this.get();
    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }
    return user;
  }

  getUserId(): string {
    return this.getOrFail().userId;
  }

  getWorkspaceId(): string | undefined {
    return this.get()?.workspaceId;
  }

  getWorkspaceIdOrFail(): string {
    const workspaceId = this.getWorkspaceId();
    if (!workspaceId) {
      throw new ForbiddenException('Workspace context is required');
    }
    return workspaceId;
  }

  getRole(): WorkspaceRole | undefined {
    return this.get()?.role;
  }

  getRoleOrFail(): WorkspaceRole {
    const role = this.getRole();
    if (!role) {
      throw new ForbiddenException('User has no role in this workspace');
    }
    return role;
  }

  hasUserType(role: WorkspaceRole): boolean {
    return this.getRole() === role;
  }
}

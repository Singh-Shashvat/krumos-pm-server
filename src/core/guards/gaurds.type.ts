import { Request } from 'express';
import { Workspace } from '@/database/entities/workspace.entity';
import { WorkspaceMember } from '@/database/entities/workspace-member.entity';

export interface JwtPayLoad {
  sub: string;
  email: string;
  name: string;
}

export interface AuthCookies {
  krumos_token?: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthCookies {
  krumos_token?: string;
}

export interface AuthenticatedRequest extends Request {
  user: CurrentUser;

  cookies: AuthCookies;

  workspace?: Workspace;
  workspaceMember?: WorkspaceMember;
  workspaceId?: string;

  params: {
    workspaceId?: string;
    slug?: string;
  };

  query: {
    workspaceId?: string;
    slug?: string;
  };

  body: {
    workspaceId?: string;
    slug?: string;
  };
}

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import { EnvConfig } from '../config/env.config';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_USER_AUTH_KEY } from '../decorators/user-auth.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { CLS_USER_KEY } from '../services/currentUser/currentUser.service';
import { WorkspaceRole } from '@/modules/members/types/workspace-role.enum';
import { AuthCookies, JwtPayLoad } from './gaurds.type';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly envConfig: EnvConfig,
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

    const workspaceRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) {
      return true;
    }

    if (!requireUserAuth && !workspaceRoles) {
      throw new UnauthorizedException(
        'Route is missing an explicit auth decorator',
      );
    }

    const request = context.switchToHttp().getRequest<Request>();

    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Authentication token missing');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayLoad>(token, {
        secret: this.envConfig.jwtConfig.jwtSecret,
      });

      const currentUser = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
      };

      request.user = currentUser;
      this.cls.set(CLS_USER_KEY, {
        userId: currentUser.id,
        email: currentUser.email,
        name: currentUser.name,
      });

      return true;
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired authentication token',
      );
    }
  }

  private extractToken(request: Request): string | undefined {
    const cookies = request.cookies as AuthCookies;
    const cookieToken = cookies.krumos_token;

    if (cookieToken) {
      return cookieToken;
    }

    const authorization = request.headers.authorization;

    if (!authorization) {
      return undefined;
    }

    const [type, token] = authorization.split(' ');

    return type === 'Bearer' ? token : undefined;
  }
}

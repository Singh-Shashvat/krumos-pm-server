import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { AppLogger } from '@/core/looger/app.logger';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { EnvConfig } from '../../core/config/env.config';
import { WorkspaceMemberRepository } from '../members/repositories/workspace-member.repository';
import { JwtPayLoad } from '@/core/guards/gaurds.type';

interface AuthenticatedSocket extends Socket {
  user?: {
    sub: string;
    email?: string;
  };
}
const parseCookies = (cookieString?: string): Record<string, string> => {
  const list: Record<string, string> = {};
  if (!cookieString) return list;
  cookieString.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    const name = parts.shift()?.trim();
    const value = parts.join('=')?.trim();
    if (name && value) {
      list[name] = decodeURIComponent(value);
    }
  });
  return list;
};

@WebSocketGateway()
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new AppLogger(EventsGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly workspaceMemberRepository: WorkspaceMemberRepository,
    private readonly envConfig: EnvConfig,
  ) {}

  afterInit(server: Server) {
    const allowedOrigins = this.envConfig.appConfig.frontendUrl;
    server.engine.opts.cors = {
      origin: allowedOrigins,
      credentials: true,
    };
    this.logger.info('WebSocket CORS configured ', {
      allowedOrigins,
    });
  }

  handleConnection(client: AuthenticatedSocket) {
    try {
      const auth = client.handshake.auth as { token: string | undefined };
      let token = auth.token;
      if (!token) {
        const cookieHeader = client.handshake.headers.cookie;
        const cookies = parseCookies(cookieHeader);
        token = cookies['krumos_token'];
      }

      if (!token) {
        client.disconnect(true);
        return;
      }
      const payload: JwtPayLoad = this.jwtService.verify(token);
      client.user = {
        sub: payload.sub,
        email: payload.email,
      };

      this.logger.info('Authenticated socket connected', {
        socketId: client.id,
        userId: payload.sub,
        email: payload.email,
      });
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error('Socket authentication failed', {
          socketId: client.id,
          error: error.message,
          stack: error.stack,
        });
      } else {
        this.logger.error('Socket authentication failed', {
          socketId: client.id,
          error: String(error),
        });
      }

      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.info('WebSocket client disconnected', {
      socketId: client.id,
      userId: client.user?.sub,
    });
  }

  @SubscribeMessage('join_workspace')
  async handleJoinWorkspace(
    @MessageBody('workspaceId') workspaceId: string,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!workspaceId) {
      return { status: 'error', message: 'workspaceId is required' };
    }

    try {
      const userId = client.user?.sub;
      if (!userId) {
        return { status: 'error', message: 'Unauthorized' };
      }

      const membership = await this.workspaceMemberRepository.findOne({
        where: { userId, workspaceId },
      });

      if (!membership) {
        return { status: 'error', message: 'forbidden' };
      }

      const room = `workspace_${workspaceId}`;
      await client.join(room);
      this.logger.info('Socket  joined workspace ', {
        socketId: client.id,
        userId: client.user?.sub,
        workspaceId,
        room,
      });
      return { status: 'ok', room };
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error('Failed to join workspace ', {
          socketId: client.id,
          userId: client.user?.sub,
          workspaceId,
          error: error.message,
          stack: error.stack,
        });
      } else {
        this.logger.error('Failed to join workspace ', {
          socketId: client.id,
          userId: client.user?.sub,
          workspaceId,
          error: String(error),
        });
      }
      return { status: 'error', message: 'failed to join workspace' };
    }
  }

  @SubscribeMessage('join_user')
  handleJoinUser(@ConnectedSocket() client: AuthenticatedSocket) {
    const userId = client.user?.sub;

    if (!userId) {
      return {
        status: 'error',
        message: 'Unauthorized',
      };
    }
    const room = `user_${userId}`;
    client.join(room);
    this.logger.info('Socket joined user room', {
      socketId: client.id,
      userId,
      room,
    });
    return { status: 'ok', room };
  }

  // Helpers to emit updates from REST controllers/services
  emitTaskUpdated(workspaceId: string, data: unknown) {
    this.server?.to(`workspace_${workspaceId}`).emit('task_updated', data);
  }

  emitNotificationCreated(
    userId: string,
    unreadCount: number,
    notification: unknown,
  ) {
    this.server?.to(`user_${userId}`).emit('notification_created', {
      unreadCount,
      notification,
    });
  }

  emitProjectCreated(workspaceId: string, data: unknown) {
    this.server?.to(`workspace_${workspaceId}`).emit('project_created', data);
  }

  emitProjectDeleted(workspaceId: string, data: unknown) {
    this.server?.to(`workspace_${workspaceId}`).emit('project_deleted', data);
  }

  emitMemberUpdated(workspaceId: string) {
    this.server?.to(`workspace_${workspaceId}`).emit('member_updated');
  }
}

import { Global, Module } from '@nestjs/common';
import { EventsGateway } from './events.gateway';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspaceMember } from '@/database/entities/workspace-member.entity';
import { EnvConfig } from '../../core/config/env.config';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [EnvConfig],
      useFactory: (envConfig: EnvConfig) => ({
        secret: envConfig.jwtConfig.jwtSecret,
        signOptions: {
          expiresIn: envConfig.jwtConfig.jwtExpiry,
        },
      }),
    }),
    TypeOrmModule.forFeature([WorkspaceMember]),
  ],
  providers: [EventsGateway],
  exports: [EventsGateway],
})
export class EventsModule {}

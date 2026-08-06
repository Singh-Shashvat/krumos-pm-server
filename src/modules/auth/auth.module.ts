import { Global, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { EnvConfig } from '../../core/config/env.config';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { UsersModule } from '../users/users.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { GoogleStrategy } from './strategies/google.strategy';

@Global()
@Module({
  imports: [
    PassportModule,
    UsersModule,
    WorkspacesModule,
    JwtModule.registerAsync({
      inject: [EnvConfig],
      useFactory: (envConfig: EnvConfig) => ({
        secret: envConfig.jwtConfig.jwtSecret,
        signOptions: {
          expiresIn: envConfig.jwtConfig.jwtExpiry,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}

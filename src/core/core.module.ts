import { Module, Global } from '@nestjs/common';
import { CurrentUserService } from './services/currentUser/currentUser.service';
import { EnvConfig } from './config/env.config';

@Global()
@Module({
  providers: [CurrentUserService, EnvConfig],
  exports: [CurrentUserService, EnvConfig],
})
export class CoreModule {}

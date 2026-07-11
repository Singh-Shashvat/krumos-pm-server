import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditSubscriber } from '../core/subscribers/audit.subscriber';
import { DbConfig } from '@/core/config/db.config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useClass: DbConfig,
    }),
  ],
  providers: [AuditSubscriber, DbConfig],
})
export class DatabaseModule {}

import { Injectable } from '@nestjs/common';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { AppDataSource } from '@/database/data-source';

@Injectable()
export class DbConfig implements TypeOrmOptionsFactory {
  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      ...AppDataSource.options,
      autoLoadEntities: true,
      entities: undefined,
    };
  }
}

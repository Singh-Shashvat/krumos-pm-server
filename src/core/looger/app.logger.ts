import pino, { Logger as PinoLogger } from 'pino';
import { EnvConfig } from '../config/env.config';

const envConfig = new EnvConfig();

export class AppLogger {
  private readonly logger: PinoLogger;
  private readonly context: string;

  constructor(context: string = 'ProjectManagement') {
    this.context = context;

    this.logger = pino(
      envConfig.appConfig.isProduction
        ? {
            level: 'info',
          }
        : {
            level: 'debug',
            transport: {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
              },
            },
          },
    );
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.logger.info({ context: this.context, ...meta }, message);
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.logger.warn({ context: this.context, ...meta }, message);
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.logger.error({ context: this.context, ...meta }, message);
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    this.logger.debug({ context: this.context, ...meta }, message);
  }
}

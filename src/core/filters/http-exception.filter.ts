import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AppResponse } from '../data/dto/api-response.dto';
import { AppLogger } from '@/core/looger/app.logger';
import { EnvConfig } from '../config/env.config';
import { QueryFailedError } from 'typeorm';
import { ExceptionResponseBody, PostgresDriverError } from './filters.type';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new AppLogger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let errorMessage = 'An unexpected error occurred';
    let details: unknown = null;

    // Handle HttpExceptions (including AppException)
    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responceBody = exceptionResponse as ExceptionResponseBody;
        errorCode = responceBody.error ?? HttpStatus[status];
        errorMessage =
          typeof responceBody.message === 'string'
            ? responceBody.message
            : exception.message;

        details = responceBody.details ?? null;

        if (Array.isArray(responceBody.message)) {
          errorCode = 'VALIDATION_ERROR';
          errorMessage = 'Validation failed';
          details = responceBody.message;
        }
      } else {
        errorCode = HttpStatus[status];
        errorMessage = exception.message;
      }
    }

    // Handle PostgreSQL errors
    else if (exception instanceof QueryFailedError) {
      const driverError = (exception as QueryFailedError<PostgresDriverError>)
        .driverError;

      const pgCode = driverError.code;
      details = driverError.detail;

      switch (pgCode) {
        case '23505':
          status = HttpStatus.CONFLICT;
          errorCode = 'RESOURCE_ALREADY_EXISTS';
          errorMessage = 'Resource already exists';
          break;

        case '23503':
          status = HttpStatus.BAD_REQUEST;
          errorCode = 'INVALID_REQUEST';
          errorMessage = 'Invalid reference';
          break;

        case '23502':
          status = HttpStatus.BAD_REQUEST;
          errorCode = 'VALIDATION_ERROR';
          errorMessage = 'Required field is missing';
          break;

        case '23514':
          status = HttpStatus.BAD_REQUEST;
          errorCode = 'VALIDATION_ERROR';
          errorMessage = 'Constraint validation failed';
          break;

        default:
          this.logger.error('Unhandled database error', {
            code: pgCode,
            detail: driverError?.detail,
            message: exception.message,
          });
      }
    }

    // Handle unexpected errors
    else if (exception instanceof Error) {
      this.logger.error('Unhandled exception', {
        message: exception.message,
        stack: exception.stack,
        exceptionName: exception.name,
      });

      errorMessage = exception.message;

      if (!new EnvConfig().appConfig.isProduction) {
        details = exception.stack;
      }
    }

    response
      .status(status)
      .json(
        AppResponse.error(
          errorCode.replace(/\s+/g, '_').toUpperCase(),
          errorMessage,
          details,
        ),
      );
  }
}

import { HttpException, HttpStatus } from '@nestjs/common';

export class AppException extends HttpException {
  constructor(
    message: string,
    status: number,
    error: string,
    public readonly details?: unknown,
  ) {
    super({ message, error, details }, status);
  }
}

export class ResourceNotFoundException extends AppException {
  constructor(resource: string, id: string) {
    super(
      `${resource} not found with id: ${id}`,
      HttpStatus.NOT_FOUND,
      'RESOURCE_NOT_FOUND',
      { resource, id },
    );
  }
}

export class ResourceAlreadyExistsException extends AppException {
  constructor(value: string, key: string) {
    super(
      `Resource with ${key} '${value}' already exists`,
      HttpStatus.CONFLICT,
      'RESOURCE_ALREADY_EXISTS',
      { value, key },
    );
  }
}

export class InvalidRequestException extends AppException {
  constructor(message: string, details?: unknown) {
    super(message, HttpStatus.BAD_REQUEST, 'INVALID_REQUEST', details);
  }
}

export class ValidationException extends AppException {
  constructor(errors: unknown) {
    super(
      'Validation failed',
      HttpStatus.BAD_REQUEST,
      'VALIDATION_ERROR',
      errors,
    );
  }
}

export class InsufficientPermissionException extends AppException {
  constructor(
    message: string = 'Insufficient permissions to perform this action',
  ) {
    super(message, HttpStatus.FORBIDDEN, 'INSUFFICIENT_PERMISSION');
  }
}

export class InvalidCredentialsException extends AppException {
  constructor(message: string = 'Invalid credentials provided') {
    super(message, HttpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS');
  }
}

export class InternalServerException extends AppException {
  constructor(message: string = 'Internal server error', details?: unknown) {
    super(
      message,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'INTERNAL_SERVER_ERROR',
      details,
    );
  }
}

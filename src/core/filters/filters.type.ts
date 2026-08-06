export interface ExceptionResponseBody {
  error?: string;
  message?: string | string[];
  details?: unknown;
}

export interface PostgresDriverError extends Error {
  code?: string;
  detail?: string;
}

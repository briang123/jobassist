// Error handling types for the JobAutoFiller application

/**
 * Base error class for application-specific errors
 */
export class AppError extends Error {
  public readonly code: string;
  public readonly context: Record<string, unknown> | undefined;

  constructor(message: string, code: string, context?: Record<string, unknown>) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.context = context;
  }
}

/**
 * Error codes for different types of application errors
 */
export enum ErrorCode {
  // Data validation errors
  INVALID_DATA = 'INVALID_DATA',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT = 'INVALID_FORMAT',

  // File operation errors
  FILE_UPLOAD_FAILED = 'FILE_UPLOAD_FAILED',
  FILE_DOWNLOAD_FAILED = 'FILE_DOWNLOAD_FAILED',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',

  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',

  // Storage errors
  STORAGE_ERROR = 'STORAGE_ERROR',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',

  // UI errors
  ELEMENT_NOT_FOUND = 'ELEMENT_NOT_FOUND',
  INVALID_OPERATION = 'INVALID_OPERATION',

  // Profile errors
  PROFILE_NOT_FOUND = 'PROFILE_NOT_FOUND',
  PROFILE_ALREADY_EXISTS = 'PROFILE_ALREADY_EXISTS',

  // Cover letter errors
  TEMPLATE_NOT_FOUND = 'TEMPLATE_NOT_FOUND',
  PLACEHOLDER_ERROR = 'PLACEHOLDER_ERROR',

  // Custom field errors
  FIELD_NOT_FOUND = 'FIELD_NOT_FOUND',
  FIELD_VALIDATION_ERROR = 'FIELD_VALIDATION_ERROR',

  // Import/Export errors
  IMPORT_ERROR = 'IMPORT_ERROR',
  EXPORT_ERROR = 'EXPORT_ERROR',
  PARSE_ERROR = 'PARSE_ERROR',

  // Generic errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
  INITIALIZATION_ERROR = 'INITIALIZATION_ERROR',
}

/**
 * Specific error types for different operations
 */
export class ValidationError extends AppError {
  constructor(message: string, field?: string, value?: unknown) {
    super(message, ErrorCode.INVALID_DATA, { field, value });
    this.name = 'ValidationError';
  }
}

export class FileError extends AppError {
  constructor(message: string, code: ErrorCode, fileName?: string) {
    super(message, code, { fileName });
    this.name = 'FileError';
  }
}

export class NetworkError extends AppError {
  constructor(message: string, statusCode?: number, url?: string) {
    super(message, ErrorCode.NETWORK_ERROR, { statusCode, url });
    this.name = 'NetworkError';
  }
}

export class StorageError extends AppError {
  constructor(message: string, operation?: string) {
    super(message, ErrorCode.STORAGE_ERROR, { operation });
    this.name = 'StorageError';
  }
}

export class UIError extends AppError {
  constructor(message: string, elementId?: string) {
    super(message, ErrorCode.ELEMENT_NOT_FOUND, { elementId });
    this.name = 'UIError';
  }
}

export class ProfileError extends AppError {
  constructor(message: string, profileName?: string) {
    super(message, ErrorCode.PROFILE_NOT_FOUND, { profileName });
    this.name = 'ProfileError';
  }
}

/**
 * Error result type for functions that can fail
 */
export type Result<T, E = AppError> = { success: true; data: T } | { success: false; error: E };

/**
 * Async result type for async functions that can fail
 */
export type AsyncResult<T, E = AppError> = Promise<Result<T, E>>;

/**
 * Error handler function type
 */
export type ErrorHandler = (error: AppError) => void;

/**
 * Error context for better debugging
 */
export interface ErrorContext {
  operation: string;
  timestamp: string;
  userId?: string;
  sessionId?: string;
  additionalData?: Record<string, unknown>;
}

/**
 * Error reporting interface
 */
export interface ErrorReporter {
  report(error: AppError, context?: ErrorContext): void;
}

/**
 * Error handling utilities
 */
export class ErrorUtils {
  /**
   * Create a success result
   */
  static success<T>(data: T): Result<T> {
    return { success: true, data };
  }

  /**
   * Create an error result
   */
  static error<T, E extends AppError>(error: E): Result<T, E> {
    return { success: false, error };
  }

  /**
   * Wrap a function that might throw in a Result
   */
  static try<T>(fn: () => T): Result<T> {
    try {
      return this.success(fn());
    } catch (error) {
      return this.error(this.normalizeError(error));
    }
  }

  /**
   * Wrap an async function that might throw in an AsyncResult
   */
  static asyncTry<T>(fn: () => Promise<T>): AsyncResult<T> {
    return fn()
      .then((data) => this.success(data))
      .catch((error) => this.error(this.normalizeError(error)));
  }

  /**
   * Normalize any error to AppError
   */
  static normalizeError(error: unknown): AppError {
    if (error instanceof AppError) {
      return error;
    }

    if (error instanceof Error) {
      return new AppError(error.message, ErrorCode.UNKNOWN_ERROR, { originalError: error });
    }

    return new AppError(String(error), ErrorCode.UNKNOWN_ERROR, { originalError: error });
  }

  /**
   * Check if a value is a Result
   */
  static isResult(value: unknown): value is Result<unknown> {
    return typeof value === 'object' && value !== null && 'success' in value;
  }

  /**
   * Extract data from a Result, throwing if it's an error
   */
  static unwrap<T>(result: Result<T>): T {
    if (result.success) {
      return result.data;
    }
    throw result.error;
  }

  /**
   * Extract data from a Result with a default value
   */
  static unwrapOr<T>(result: Result<T>, defaultValue: T): T {
    return result.success ? result.data : defaultValue;
  }
}

/**
 * Error logging interface
 */
export interface ErrorLogger {
  log(error: AppError, context?: ErrorContext): void;
  warn(message: string, context?: ErrorContext): void;
  info(message: string, context?: ErrorContext): void;
}

/**
 * Default error logger implementation
 */
export class ConsoleErrorLogger implements ErrorLogger {
  log(error: AppError, context?: ErrorContext): void {
    console.error(`[${error.code}] ${error.message}`, {
      error,
      context,
      stack: error.stack,
    });
  }

  warn(message: string, context?: ErrorContext): void {
    console.warn(`[WARNING] ${message}`, { context });
  }

  info(message: string, context?: ErrorContext): void {
    console.info(`[INFO] ${message}`, { context });
  }
}

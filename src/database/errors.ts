/**
 * SOLO LEVELING - Database Error Handling
 *
 * Custom error types and error handling utilities for the database layer.
 * Provides structured error information for debugging and user feedback.
 */

/** Base error class for all database-related errors */
export class DatabaseError extends Error {
  /** Error code for programmatic handling */
  readonly code: string
  /** Whether this error is recoverable */
  readonly recoverable: boolean
  /** Original error (if wrapped) */
  readonly cause?: Error

  constructor(
    message: string,
    code: string,
    recoverable: boolean = false,
    cause?: Error
  ) {
    super(message)
    this.name = 'DatabaseError'
    this.code = code
    this.recoverable = recoverable
    if (cause) this.cause = cause
  }
}

/** Error thrown when database connection fails */
export class ConnectionError extends DatabaseError {
  constructor(message: string, cause?: Error) {
    super(message, 'DB_CONNECTION_ERROR', true, cause)
    this.name = 'ConnectionError'
  }
}

/** Error thrown when database initialization fails */
export class InitializationError extends DatabaseError {
  constructor(message: string, cause?: Error) {
    super(message, 'DB_INITIALIZATION_ERROR', false, cause)
    this.name = 'InitializationError'
  }
}

/** Error thrown when a migration fails */
export class MigrationError extends DatabaseError {
  constructor(message: string, cause?: Error) {
    super(message, 'DB_MIGRATION_ERROR', false, cause)
    this.name = 'MigrationError'
  }
}

/** Error thrown when a record is not found */
export class NotFoundError extends DatabaseError {
  constructor(entity: string, id: string) {
    super(`${entity} with id '${id}' not found`, 'DB_NOT_FOUND', true)
    this.name = 'NotFoundError'
  }
}

/** Error thrown when a validation fails */
export class ValidationError extends DatabaseError {
  constructor(message: string) {
    super(message, 'DB_VALIDATION_ERROR', true)
    this.name = 'ValidationError'
  }
}

/** Error thrown when a unique constraint is violated */
export class UniqueConstraintError extends DatabaseError {
  constructor(field: string, value: string) {
    super(
      `Duplicate value for '${field}': '${value}'`,
      'DB_UNIQUE_CONSTRAINT',
      true
    )
    this.name = 'UniqueConstraintError'
  }
}

/**
 * Wraps an unknown error into a DatabaseError.
 * Handles Prisma-specific errors and generic errors.
 */
export function wrapDatabaseError(error: unknown): DatabaseError {
  if (error instanceof DatabaseError) {
    return error
  }

  if (error instanceof Error) {
    // Check for Prisma error codes
    const prismaError = error as Error & { code?: string; meta?: unknown }
    const code = prismaError.code

    if (code === 'P2002') {
      // Unique constraint violation
      const meta = prismaError.meta as { target?: string[] } | undefined
      const field = meta?.target?.[0] ?? 'unknown'
      return new UniqueConstraintError(field, '')
    }

    if (code === 'P2025') {
      // Record not found
      return new NotFoundError('Record', 'unknown')
    }

    if (code?.startsWith('P1')) {
      // Connection errors
      return new ConnectionError(error.message, error)
    }

    if (code?.startsWith('P3')) {
      // Migration errors
      return new MigrationError(error.message, error)
    }

    return new DatabaseError(error.message, code ?? 'DB_UNKNOWN_ERROR', false, error)
  }

  return new DatabaseError(
    typeof error === 'string' ? error : 'An unknown database error occurred',
    'DB_UNKNOWN_ERROR',
    false
  )
}

/**
 * Executes a database operation with error handling.
 * Wraps any thrown error into a DatabaseError.
 */
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  context?: string
): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    const dbError = wrapDatabaseError(error)
    if (context) {
      console.error(`[Database] ${context}:`, dbError.message)
    }
    throw dbError
  }
}
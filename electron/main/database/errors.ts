/**
 * Ascendant - Database errors.
 */

export class DatabaseError extends Error {
  readonly code: string

  constructor(message: string, code = 'DB_ERROR', options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'DatabaseError'
    this.code = code
  }
}

export class NotFoundError extends DatabaseError {
  constructor(entity: string, id: string) {
    super(`${entity} with id '${id}' not found`, 'DB_NOT_FOUND')
    this.name = 'NotFoundError'
  }
}

export class ValidationError extends DatabaseError {
  constructor(message: string) {
    super(message, 'DB_VALIDATION_ERROR')
    this.name = 'ValidationError'
  }
}

export class MigrationError extends DatabaseError {
  constructor(message: string, cause?: unknown) {
    super(message, 'DB_MIGRATION_ERROR', { cause })
    this.name = 'MigrationError'
  }
}

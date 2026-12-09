/**
 * SOLO LEVELING - Backup & Restore Error Handling
 *
 * Structured error hierarchy for the backup system.
 * Mirrors the storage (electron/main/storage/errors.ts) and database
 * (src/database/errors.ts) error patterns with typed codes,
 * recoverability flags, and optional causes.
 */

// -----------------------------------------------------------------------------
// Error Hierarchy
// -----------------------------------------------------------------------------

/** Base error class for all backup-related errors */
export class BackupError extends Error {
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
    this.name = 'BackupError'
    this.code = code
    this.recoverable = recoverable
    if (cause) this.cause = cause
  }
}

/** Error thrown when the backup service has not been initialized */
export class BackupNotInitializedError extends BackupError {
  constructor() {
    super(
      'Backup service is not initialized',
      'BACKUP_NOT_INITIALIZED',
      false
    )
    this.name = 'BackupNotInitializedError'
  }
}

/** Error thrown when another backup operation is already running */
export class BackupBusyError extends BackupError {
  constructor(operation: string) {
    super(
      `Another backup operation is already running (${operation})`,
      'BACKUP_BUSY',
      true
    )
    this.name = 'BackupBusyError'
  }
}

/** Error thrown when a backup record/archive cannot be found */
export class BackupNotFoundError extends BackupError {
  constructor(reference: string) {
    super(`Backup not found: '${reference}'`, 'BACKUP_NOT_FOUND', true)
    this.name = 'BackupNotFoundError'
  }
}

/** Error thrown when backup validation fails */
export class BackupValidationError extends BackupError {
  constructor(message: string, cause?: Error) {
    super(message, 'BACKUP_VALIDATION_ERROR', true, cause)
    this.name = 'BackupValidationError'
  }
}

/** Error thrown when creating a backup fails */
export class BackupCreateError extends BackupError {
  constructor(message: string, cause?: Error) {
    super(message, 'BACKUP_CREATE_ERROR', true, cause)
    this.name = 'BackupCreateError'
  }
}

/** Error thrown when restoring a backup fails */
export class BackupRestoreError extends BackupError {
  constructor(message: string, cause?: Error) {
    super(message, 'BACKUP_RESTORE_ERROR', true, cause)
    this.name = 'BackupRestoreError'
  }
}

/** Error thrown when deleting a backup fails */
export class BackupDeleteError extends BackupError {
  constructor(message: string, cause?: Error) {
    super(message, 'BACKUP_DELETE_ERROR', true, cause)
    this.name = 'BackupDeleteError'
  }
}

/** Error thrown when backup configuration is invalid */
export class BackupConfigError extends BackupError {
  constructor(message: string) {
    super(message, 'BACKUP_CONFIG_ERROR', false)
    this.name = 'BackupConfigError'
  }
}

/** Error thrown when a backup archive fails integrity verification */
export class BackupIntegrityError extends BackupError {
  constructor(message: string, cause?: Error) {
    super(message, 'BACKUP_INTEGRITY_ERROR', true, cause)
    this.name = 'BackupIntegrityError'
  }
}

// -----------------------------------------------------------------------------
// Wrapping & Payloads
// -----------------------------------------------------------------------------

/** IPC-safe serialized backup error */
export interface BackupErrorPayload {
  name: string
  message: string
  code: string
  recoverable: boolean
}

/** Converts a BackupError (or any error) into a BackupError */
export function toBackupError(error: unknown, context?: string): BackupError {
  if (error instanceof BackupError) {
    return error
  }

  if (error instanceof Error) {
    const message = context
      ? `${context}: ${error.message}`
      : error.message
    return new BackupError(
      message,
      'BACKUP_UNKNOWN_ERROR',
      false,
      error
    )
  }

  return new BackupError(
    context ? `${context}: Unknown error` : 'An unknown backup error occurred',
    'BACKUP_UNKNOWN_ERROR',
    false
  )
}

/** Serializes a BackupError into an IPC-safe payload */
export function backupErrorToPayload(error: unknown): BackupErrorPayload {
  const backupError = toBackupError(error)
  return {
    name: backupError.name,
    message: backupError.message,
    code: backupError.code,
    recoverable: backupError.recoverable
  }
}


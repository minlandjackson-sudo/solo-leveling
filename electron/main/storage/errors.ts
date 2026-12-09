/**
 * SOLO LEVELING - File Storage Error Handling
 *
 * Custom error types and error handling utilities for the storage layer.
 * Mirrors the database error pattern (src/database/errors.ts) with
 * structured error codes and recoverability flags.
 */

/** Base error class for all storage-related errors */
export class StorageError extends Error {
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
    this.name = 'StorageError'
    this.code = code
    this.recoverable = recoverable
    if (cause) this.cause = cause
  }
}

/** Error thrown when the storage manager has not been initialized */
export class StorageNotInitializedError extends StorageError {
  constructor() {
    super(
      'Storage manager is not initialized. Call storageManager.initialize() after app ready.',
      'STORAGE_NOT_INITIALIZED',
      false
    )
    this.name = 'StorageNotInitializedError'
  }
}

/** Error thrown when a requested file does not exist */
export class FileNotFoundError extends StorageError {
  constructor(path: string) {
    super(`File not found: ${path}`, 'FILE_NOT_FOUND', true)
    this.name = 'FileNotFoundError'
  }
}

/** Error thrown when reading a file fails */
export class FileReadError extends StorageError {
  constructor(message: string, cause?: Error) {
    super(message, 'FILE_READ_ERROR', true, cause)
    this.name = 'FileReadError'
  }
}

/** Error thrown when writing a file fails */
export class FileWriteError extends StorageError {
  constructor(message: string, cause?: Error) {
    super(message, 'FILE_WRITE_ERROR', true, cause)
    this.name = 'FileWriteError'
  }
}

/** Error thrown when a path is invalid or escapes its namespace root */
export class PathAccessError extends StorageError {
  constructor(message: string) {
    super(message, 'PATH_ACCESS_ERROR', false)
    this.name = 'PathAccessError'
  }
}

/** Error thrown when a delete/clear operation fails */
export class FileDeleteError extends StorageError {
  constructor(message: string, cause?: Error) {
    super(message, 'FILE_DELETE_ERROR', true, cause)
    this.name = 'FileDeleteError'
  }
}

/**
 * Wraps an unknown error into a StorageError.
 * Handles node fs errors and generic errors.
 */
export function wrapStorageError(error: unknown): StorageError {
  if (error instanceof StorageError) {
    return error
  }

  if (error instanceof Error) {
    // Node fs errors carry a numeric errno and a code like 'ENOENT'
    const fsError = error as Error & { code?: string; errno?: number }

    if (fsError.code === 'ENOENT') {
      return new FileNotFoundError(fsError.message)
    }

    if (fsError.code === 'EACCES' || fsError.code === 'EPERM') {
      return new StorageError(
        `Permission denied: ${fsError.message}`,
        'FILE_PERMISSION_ERROR',
        false,
        error
      )
    }

    if (fsError.code === 'ENOTDIR' || fsError.code === 'EISDIR') {
      return new PathAccessError(fsError.message)
    }

    if (fsError.code === 'ENOSPC') {
      return new StorageError(
        `No disk space left: ${fsError.message}`,
        'NO_DISK_SPACE',
        false,
        error
      )
    }

    return new StorageError(
      fsError.message,
      fsError.code ?? 'STORAGE_UNKNOWN_ERROR',
      false,
      error
    )
  }

  return new StorageError(
    typeof error === 'string' ? error : 'An unknown storage error occurred',
    'STORAGE_UNKNOWN_ERROR',
    false
  )
}

/**
 * Executes a storage operation with error handling.
 * Wraps any thrown error into a StorageError.
 */
export async function withStorageErrorHandling<T>(
  operation: () => Promise<T>,
  context?: string
): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    const storageError = wrapStorageError(error)
    if (context) {
      console.error(`[Storage] ${context}:`, storageError.message)
    }
    throw storageError
  }
}


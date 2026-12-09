/**
 * SOLO LEVELING - File Storage Layer Barrel Exports
 *
 * Central export point for the storage infrastructure.
 *
 * @example
 * ```ts
 * import { storageManager } from './storage'
 * import type { StorageNamespace } from './storage'
 * ```
 */

// Storage manager
export { storageManager } from './storageManager'
export type {
  StorageNamespace,
  WriteFileOptionsInput,
  StorageInitializationResult
} from './storageManager'

// File utilities
export {
  atomicWriteFile,
  atomicWriteJson,
  appendText,
  copyFile,
  displayPath,
  ensureDirectory,
  getStats,
  isFile,
  isPathInside,
  listDirectory,
  parentName,
  pathExists,
  removeDirectory,
  removeFile,
  resolveSafe,
  safeJoin,
  safeReadBinary,
  safeReadFile,
  safeReadJson,
  safeReadText,
  sanitizeFileName,
  uniqueFilePath,
  validateSegment
} from './fileUtils'
export type { DirectoryEntry, FileStats } from './fileUtils'

// Error handling
export {
  StorageError,
  StorageNotInitializedError,
  FileNotFoundError,
  FileReadError,
  FileWriteError,
  FileDeleteError,
  PathAccessError,
  wrapStorageError,
  withStorageErrorHandling
} from './errors'


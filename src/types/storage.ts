/**
 * SOLO LEVELING - File Storage Types
 *
 * Renderer-facing type definitions for the file storage system.
 * These types describe the IPC contract between the renderer and
 * the main-process StorageManager (electron/main/storage).
 */

// -----------------------------------------------------------------------------
// Namespaces
// -----------------------------------------------------------------------------

/** Storage namespaces available to the renderer */
export type StorageNamespace =
  | 'userData'
  | 'cache'
  | 'exports'
  | 'temp'
  | 'backups'
  | 'attachments'
  | 'logs'

// -----------------------------------------------------------------------------
// Paths
// -----------------------------------------------------------------------------

/** Storage path information returned to the renderer */
export interface StoragePaths {
  root: string
  namespaces: Record<StorageNamespace, string>
}

/** Result of a storage initialization call */
export interface StorageInitializationResult {
  root: string
  namespaces: Record<StorageNamespace, string>
  created: string[]
  duration: number
}

// -----------------------------------------------------------------------------
// Entries & Stats
// -----------------------------------------------------------------------------

/** Metadata about an entry in a directory listing */
export interface StorageEntryInfo {
  name: string
  path: string
  type: 'file' | 'directory' | 'other'
  size: number
  modifiedAt: string | null
  createdAt: string | null
}

/** File statistics for a storage path */
export interface StorageStats {
  size: number
  isFile: boolean
  isDirectory: boolean
  createdAt: string
  modifiedAt: string
  accessedAt: string
}

// -----------------------------------------------------------------------------
// Read / Write Options
// -----------------------------------------------------------------------------

/** Options for writing files through the storage API */
export interface WriteFileOptions {
  encoding?: BufferEncoding | null
  mode?: number
  flag?: string
}

/** Result of a file read operation */
export interface StorageFileResult {
  /** Absolute path of the file that was read */
  path: string
  /** Text content (when read as text) */
  text: string | null
  /** Binary content (when read as binary) */
  data: Uint8Array | null
  /** Whether the file existed */
  exists: boolean
}

// -----------------------------------------------------------------------------
// Error Shape
// -----------------------------------------------------------------------------

/** Structured error returned from the main process over IPC */
export interface StorageErrorPayload {
  name: string
  message: string
  code: string
  recoverable: boolean
}


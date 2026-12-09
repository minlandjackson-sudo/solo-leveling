/**
 * SOLO LEVELING - Backup & Restore Domain Types
 *
 * Pure, dependency-free domain types shared between the main process
 * (electron/main/backup), the preload bridge, and the renderer.
 *
 * These types define the contract for the Backup & Restore system:
 * - Manual & automatic backups
 * - Restore operations with rollback
 * - Persistent backup history
 * - Compression metadata
 * - Progress reporting over IPC
 * - Validation results
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

/** Format marker stored inside every backup archive's manifest */
export const BACKUP_MANIFEST_FORMAT = 'solo-leveling-backup'

/** Current manifest schema version */
export const BACKUP_MANIFEST_VERSION = 1

/** File extension used for backup archives (a ZIP container) */
export const BACKUP_FILE_EXTENSION = '.slbackup'

/** Archive entry names */
export const BACKUP_MANIFEST_NAME = 'manifest.json'
export const BACKUP_DB_NAME = 'solo-leveling.db'
export const BACKUP_WAL_NAME = 'solo-leveling.db-wal'
export const BACKUP_SHM_NAME = 'solo-leveling.db-shm'
export const BACKUP_ATTACHMENTS_PREFIX = 'attachments/'

// -----------------------------------------------------------------------------
// Enums
// -----------------------------------------------------------------------------

/** How a backup was created */
export type BackupSource = 'manual' | 'automatic'

/** Automatic backup frequency */
export type BackupFrequency = 'never' | 'daily' | 'weekly' | 'monthly'

/** Lifecycle status of a backup record */
export type BackupStatus = 'completed' | 'failed' | 'running'

/** Kinds of long-running backup operations */
export type BackupOperation = 'create' | 'restore' | 'validate' | 'delete' | 'prune'

// -----------------------------------------------------------------------------
// Manifest (stored inside the archive)
// -----------------------------------------------------------------------------

/** Metadata for a single file stored in the archive */
export interface BackupManifestEntry {
  /** Path inside the archive (forward slashes) */
  path: string
  /** Original file name */
  originalName: string
  /** Uncompressed size in bytes */
  size: number
  /** Compressed size in bytes */
  compressedSize: number
  /** CRC-32 checksum of the uncompressed data */
  crc32: number
  /** Last modified timestamp (ISO) */
  modifiedAt: string
}

/** Manifest describing the contents of a backup archive */
export interface BackupManifest {
  /** Format marker (BACKUP_MANIFEST_FORMAT) */
  format: string
  /** Manifest schema version */
  version: number
  /** App version at backup time */
  appVersion: string
  /** Database schema version at backup time */
  schemaVersion?: string
  /** ISO timestamp when the backup was created */
  createdAt: string
  /** How the backup was created */
  source: BackupSource
  /** Whether attachments were included */
  includeAttachments: boolean
  /** Compression configuration */
  compression: {
    method: 'deflate' | 'store'
    level: number
  }
  /** Per-file SHA-256 checksums (archive path -> hex digest) */
  checksums: Record<string, string>
  /** File metadata list */
  files: BackupManifestEntry[]
  /** Archive size summary */
  size?: {
    /** Total uncompressed size in bytes */
    uncompressed: number
    /** Total compressed size in bytes */
    compressed: number
  }
}

// -----------------------------------------------------------------------------
// History
// -----------------------------------------------------------------------------

/** A recorded backup entry in the history store */
export interface BackupRecord {
  /** Unique backup id (UUID) */
  id: string
  /** Archive file name on disk */
  fileName: string
  /** ISO creation timestamp */
  createdAt: string
  /** Archive total size in bytes (on disk) */
  size: number
  /** Sum of compressed entry sizes in bytes */
  compressedSize: number
  /** Sum of uncompressed entry sizes in bytes */
  originalSize: number
  /** How the backup was created */
  source: BackupSource
  /** Lifecycle status */
  status: BackupStatus
  /** Whether attachments were included */
  includeAttachments: boolean
  /** SHA-256 of the archive file */
  checksum: string
  /** Duration of the backup operation in ms */
  duration: number
  /** Database schema version at backup time */
  schemaVersion?: string
  /** Error message when status is 'failed' */
  error?: string
}

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

/** Backup service configuration */
export interface BackupConfig {
  /** Enable automatic backups */
  autoBackup: boolean
  /** Automatic backup frequency */
  frequency: BackupFrequency
  /** Maximum number of backups to retain */
  keepLastBackups: number
  /** Include the attachments folder in backups */
  includeAttachments: boolean
  /** Optional external backup directory (absolute path) */
  location?: string
}

// -----------------------------------------------------------------------------
// Options & Archive
// -----------------------------------------------------------------------------

/** Options for creating a backup */
export interface BackupOptions {
  /** Whether to include the attachments folder */
  includeAttachments: boolean
  /** How the backup was created */
  source?: BackupSource
  /** Optional label for the backup */
  label?: string
  /** Optional notes for the backup */
  notes?: string
}

/** A completed backup archive */
export interface BackupArchive {
  /** Unique backup id (file name) */
  id: string
  /** Archive file name on disk */
  name: string
  /** Absolute path of the archive file */
  path: string
  /** Absolute path of the sidecar manifest file */
  manifestPath: string
  /** The backup manifest */
  manifest: BackupManifest
  /** ISO creation timestamp */
  createdAt: Date
  /** Archive total size in bytes */
  size: number
  /** Compressed size in bytes */
  compressedSize: number
}

/** Progress event emitted during backup operations */
export interface BackupProgress {
  /** Current phase label */
  phase: string
  /** Progress percentage 0-100 */
  percent: number
  /** Optional phase message */
  message?: string
}

/** Progress event emitted during backup operations */
export interface BackupProgressEvent {
  /** The operation in progress */
  operation: BackupOperation
  /** Human-readable phase label */
  phase: string
  /** Progress percentage 0-100 */
  percent: number
  /** Items processed */
  current: number
  /** Total items */
  total: number
  /** Optional phase message */
  message?: string
  /** Backup id when known */
  backupId?: string
}

// -----------------------------------------------------------------------------
// Service Status
// -----------------------------------------------------------------------------

/** Snapshot of the backup service state */
export interface BackupServiceStatus {
  /** Whether the service is initialized */
  initialized: boolean
  /** Whether an operation is running */
  busy: boolean
  /** Currently running operation, if any */
  currentOperation: BackupOperation | null
  /** ISO timestamp of the last automatic backup */
  lastRunAt: string | null
  /** ISO timestamp of the next scheduled automatic backup */
  nextRunAt: string | null
  /** Absolute path of the backups directory */
  backupsDirectory: string
}

// -----------------------------------------------------------------------------
// Results
// -----------------------------------------------------------------------------

/** Result of creating a backup */
export interface CreateBackupResult {
  /** The recorded backup entry */
  record: BackupRecord
  /** Absolute path of the archive file */
  path: string
  /** Operation duration in ms */
  duration: number
  /** File names pruned during retention cleanup */
  pruned: string[]
}

/** Result of restoring a backup */
export interface RestoreResult {
  /** Id of the restored backup */
  backupId: string
  /** ISO restore timestamp */
  restoredAt: string
  /** Operation duration in ms */
  duration: number
  /** Whether the restored database passed the integrity check */
  integrityOk: boolean
  /** Files restored */
  filesRestored: string[]
  /** Absolute path of the restored database */
  dbPath: string
  /** Number of attachment files restored */
  attachmentsRestored: number
}

/** Result of deleting a backup */
export interface DeleteBackupResult {
  /** Whether an archive file was removed */
  deleted: boolean
  /** File names pruned */
  pruned: string[]
}

/** Result of validating a backup archive */
export interface ValidationResult {
  /** Id of the validated backup */
  backupId: string
  /** Whether the backup is fully valid */
  valid: boolean
  /** ISO validation timestamp */
  checkedAt: string
  /** SHA-256 of the archive file */
  archiveChecksum: string
  /** Whether the archive parses and the manifest is valid */
  manifestValid: boolean
  /** Whether all entry checksums (CRC-32 + SHA-256) match */
  checksumsValid: boolean
  /** Whether the embedded database has a valid SQLite header */
  sqliteValid: boolean
  /** Validation error messages */
  errors: string[]
}

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

/** Default backup configuration */
export const DEFAULT_BACKUP_CONFIG: BackupConfig = {
  autoBackup: false,
  frequency: 'weekly',
  keepLastBackups: 5,
  includeAttachments: true,
  location: undefined
}


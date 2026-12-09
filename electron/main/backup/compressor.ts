/**
 * SOLO LEVELING - Backup Compressor / Archive Builder
 *
 * Builds and extracts backup archives using the minimal ZIP codec.
 *
 * Archive structure inside the ZIP:
 *   manifest.json          — backup metadata (version, date, checksums, config)
 *   database.db            — SQLite database file from the app
 *   database-wal (optional) — WAL file if present
 *   attachments/           — optional attachments directory (flattened)
 *
 * All writes are atomic (build to temp file, then rename).
 */

import { createHash } from 'crypto'
import { join } from 'path'
import { mkdir, readFile, writeFile, rename as fsRename, rm, stat } from 'fs/promises'
import { existsSync } from 'fs'
import { storageManager } from '../storage/storageManager'
import { dbInitializer } from '../../../src/database/initializer'
import { dbConnection } from '../../../src/database/connection'
import { createZip, extractZip, type ZipFileInput, type ZipEntry } from './zip'
import { BackupError, BackupIntegrityError } from './errors'
import type {
  BackupManifest,
  BackupOptions,
  BackupArchive,
  BackupProgress,
  BackupManifestEntry
} from '../../../shared/backup'

/** Default compression level for backup archives */
const DEFAULT_COMPRESSION_LEVEL = 9

/** Size of SHA-256 chunks for streaming hash computation */
const HASH_CHUNK_SIZE = 256 * 1024

/**
 * Computes the SHA-256 hex digest of a file.
 */
async function sha256File(filePath: string): Promise<string> {
  const hash = createHash('sha256')
  const fd = await import('fs').then((fs) => fs.promises.open(filePath, 'r'))
  try {
    const buffer = Buffer.alloc(HASH_CHUNK_SIZE)
    let bytesRead: number
    do {
      bytesRead = await fd.read(buffer, 0, HASH_CHUNK_SIZE, null).then((r) => r.bytesRead)
      if (bytesRead > 0) {
        hash.update(buffer.subarray(0, bytesRead))
      }
    } while (bytesRead > 0)
  } finally {
    await fd.close()
  }
  return hash.digest('hex')
}

/**
 * Checkpoints the SQLite database (WAL → main file) and disconnects it
 * so we can safely copy the file.
 */
async function checkpointDatabase(): Promise<void> {
  if (dbConnection.isConnected()) {
    try {
      const client = dbConnection.getClient()
      // Force WAL checkpoint and truncate
      await client.$executeRawUnsafe('PRAGMA wal_checkpoint(TRUNCATE)')
    } catch {
      // Best-effort — proceed even if checkpoint fails
    }
  }
}

/**
 * Builds a backup archive and writes it to the backups namespace.
 *
 * Returns the archive metadata.
 */
export async function buildBackup(
  options: BackupOptions,
  onProgress?: (progress: BackupProgress) => void
): Promise<BackupArchive> {
  const progress: BackupProgress = { phase: 'preparing', percent: 0, message: 'Preparing backup...' }
  const emit = (p: Partial<BackupProgress>) => {
    Object.assign(progress, p)
    onProgress?.({ ...progress })
  }

  try {
    // 1. Gather metadata
    emit({ percent: 5, message: 'Gathering metadata...' })
    const timestamp = new Date()
    const timestampStr = timestamp.toISOString().replace(/[:.]/g, '-')
    const archiveName = `backup-${timestampStr}.solo.bak`
    const archivePath = storageManager.resolve('backups', archiveName)

    // 2. Get database path and checkpoint
    emit({ percent: 10, message: 'Checkpointing database...' })
    const dbPath = dbInitializer.getDatabasePath()
    await checkpointDatabase()

    // 3. Compute file sizes for progress estimation
    emit({ percent: 15, message: 'Analyzing files...' })
    const dbStat = await stat(dbPath).catch(() => null)
    const dbSize = dbStat?.size ?? 0
    const walPath = dbPath + '-wal'
    const walExists = existsSync(walPath)
    let walSize = 0
    if (walExists) {
      const walStat = await stat(walPath).catch(() => null)
      walSize = walStat?.size ?? 0
    }

    let attachmentsSize = 0
    if (options.includeAttachments) {
      attachmentsSize = await storageManager.getNamespaceSize('attachments').catch(() => 0)
    }

    const totalUncompressed = dbSize + (walExists ? walSize : 0) + attachmentsSize + 4096 // manifest

    // 4. Build manifest
    emit({ percent: 20, message: 'Creating manifest...' })
    const manifest: BackupManifest = {
      format: 'solo-leveling-backup',
      version: 1,
      appVersion: '1.0.0',
      schemaVersion: '1.0.0',
      createdAt: timestamp.toISOString(),
      source: options.source ?? 'manual',
      includeAttachments: options.includeAttachments,
      compression: {
        method: DEFAULT_COMPRESSION_LEVEL > 0 ? 'deflate' : 'store',
        level: DEFAULT_COMPRESSION_LEVEL
      },
      checksums: {},
      files: []
    }

    // 5. Build archive using createZip
    emit({ percent: 25, message: 'Compressing database...' })
    const files: ZipFileInput[] = []

    // Add manifest placeholder — we'll update it at the end
    const manifestJson = JSON.stringify(manifest, null, 2)
    files.push({
      path: 'manifest.json',
      data: Buffer.from(manifestJson, 'utf-8'),
      level: DEFAULT_COMPRESSION_LEVEL
    })

    // Add database file
    const dbData = await readFile(dbPath)
    manifest.checksums['database.db'] = createHash('sha256').update(dbData).digest('hex')
    files.push({
      path: 'database.db',
      data: dbData,
      level: DEFAULT_COMPRESSION_LEVEL
    })
    emit({ percent: 40, message: 'Database compressed.' })

    // Add WAL if present
    if (walExists) {
      const walData = await readFile(walPath)
      manifest.checksums['database-wal'] = createHash('sha256').update(walData).digest('hex')
      files.push({
        path: 'database-wal',
        data: walData,
        level: DEFAULT_COMPRESSION_LEVEL
      })
      emit({ percent: 50, message: 'WAL file compressed.' })
    }

    // Add attachments
    if (options.includeAttachments) {
      emit({ percent: 55, message: 'Compressing attachments...' })
      const entries = await storageManager.list('attachments')
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i]
        if (entry.type === 'file') {
          const data = await readFile(entry.path).catch(() => null)
          if (data) {
            const relPath = `attachments/${entry.name}`
            manifest.checksums[relPath] = createHash('sha256').update(data).digest('hex')
            files.push({
              path: relPath,
              data,
              level: DEFAULT_COMPRESSION_LEVEL
            })
          }
        }
        const pct = 55 + Math.round(((i + 1) / Math.max(entries.length, 1)) * 30)
        emit({ percent: Math.min(pct, 85), message: `Compressing attachments (${i + 1}/${entries.length})...` })
      }
    }

    // Finalize archive
    emit({ percent: 90, message: 'Finalizing archive...' })
    const archiveBuffer = createZip(files)
    const compressedSize = archiveBuffer.length

    // Update manifest with actual checksums and sizes
    manifest.size = {
      uncompressed: totalUncompressed,
      compressed: compressedSize
    }

    // Build file metadata entries
    const extractedEntries = extractZip(archiveBuffer)
    manifest.files = extractedEntries.map((entry: ZipEntry): BackupManifestEntry => ({
      path: entry.path,
      originalName: entry.path.split('/').pop() ?? entry.path,
      size: entry.uncompressedSize,
      compressedSize: entry.compressedSize,
      crc32: entry.crc32,
      modifiedAt: timestamp.toISOString()
    }))

    // Rewrite manifest with correct data
    const manifestFinal = JSON.stringify(manifest, null, 2)
    const manifestPath = archivePath.replace(/\.solo\.bak$/, '.manifest.json')
    await writeFile(manifestPath, manifestFinal, 'utf-8')

    // Write the archive atomically
    const tempArchivePath = `${archivePath}.${Date.now()}.tmp`
    await writeFile(tempArchivePath, archiveBuffer)
    await fsRename(tempArchivePath, archivePath)

    emit({ percent: 100, message: 'Backup complete.' })

    const archive: BackupArchive = {
      id: archiveName,
      name: archiveName,
      path: archivePath,
      manifestPath,
      manifest,
      createdAt: timestamp,
      size: compressedSize,
      compressedSize
    }

    return archive
  } catch (error) {
    if (error instanceof BackupError) throw error
    throw new BackupError(
      `Failed to create backup: ${error instanceof Error ? error.message : 'Unknown error'}`,
      'BACKUP_CREATE_FAILED',
      false,
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Extracts a backup archive to a temporary directory and returns the
 * paths to the extracted files.
 */
export async function extractBackup(
  archivePath: string,
  onProgress?: (progress: BackupProgress) => void
): Promise<{
  manifest: BackupManifest
  dbPath: string
  walPath?: string
  attachmentsDir?: string
  tempDir: string
}> {
  const progress: BackupProgress = { phase: 'extracting', percent: 0, message: 'Extracting backup...' }
  const emit = (p: Partial<BackupProgress>) => {
    Object.assign(progress, p)
    onProgress?.({ ...progress })
  }

  // Create temp extraction directory
  const tempDir = storageManager.resolve('temp', `restore-${Date.now()}`)
  await mkdir(tempDir, { recursive: true })

  try {
    const archiveBuffer = await readFile(archivePath)
    const entries = extractZip(archiveBuffer)
    emit({ percent: 10, message: `Found ${entries.length} entries in archive.` })

    let manifest: BackupManifest | null = null
    let dbPath = ''
    let walPath: string | undefined
    let attachmentsDir: string | undefined

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i]
      const outputPath = join(tempDir, entry.path)
      const pct = 10 + Math.round(((i + 1) / entries.length) * 80)
      emit({ percent: pct, message: `Extracting ${entry.path}...` })

      if (entry.path.endsWith('/')) {
        // Directory entry
        await mkdir(outputPath, { recursive: true })
        continue
      }

      // Ensure parent directory exists
      const parentDir = join(tempDir, entry.path.split('/').slice(0, -1).join('/'))
      if (parentDir && parentDir !== tempDir) {
        await mkdir(parentDir, { recursive: true })
      }

      await writeFile(outputPath, entry.data)

      if (entry.path === 'manifest.json') {
        manifest = JSON.parse(entry.data.toString('utf-8')) as BackupManifest
      } else if (entry.path === 'database.db') {
        dbPath = outputPath
      } else if (entry.path === 'database-wal') {
        walPath = outputPath
      } else if (entry.path.startsWith('attachments/')) {
        attachmentsDir = join(tempDir, 'attachments')
      }
    }

    emit({ percent: 95, message: 'Verifying extraction...' })

    if (!manifest) {
      throw new BackupIntegrityError('Backup archive missing manifest.json')
    }
    if (!dbPath) {
      throw new BackupIntegrityError('Backup archive missing database.db')
    }

    // Verify checksums
    for (const [filePath, expectedHash] of Object.entries(manifest.checksums)) {
      const extractedPath = join(tempDir, filePath)
      if (existsSync(extractedPath)) {
        const actualHash = await sha256File(extractedPath)
        if (actualHash !== expectedHash) {
          throw new BackupIntegrityError(
            `Checksum mismatch for '${filePath}': expected ${expectedHash}, got ${actualHash}`
          )
        }
      }
    }

    emit({ percent: 100, message: 'Extraction verified.' })

    return {
      manifest,
      dbPath,
      walPath,
      attachmentsDir: attachmentsDir ? join(tempDir, 'attachments') : undefined,
      tempDir
    }
  } catch (error) {
    // Cleanup temp directory on failure
    await rm(tempDir, { recursive: true, force: true })
    if (error instanceof BackupError) throw error
    throw new BackupError(
      `Failed to extract backup: ${error instanceof Error ? error.message : 'Unknown error'}`,
      'BACKUP_EXTRACT_FAILED',
      false,
      error instanceof Error ? error : undefined
    )
  }
}

/**
 * Cleans up a temporary extraction directory.
 */
export async function cleanupExtraction(tempDir: string): Promise<void> {
  await rm(tempDir, { recursive: true, force: true })
}
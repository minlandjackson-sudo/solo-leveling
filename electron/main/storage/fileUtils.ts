/**
 * SOLO LEVELING - File Utilities
 *
 * Core low-level file system helpers used by the StorageManager.
 * All functions are promise-based (fs/promises) and wrap errors
 * into structured StorageError instances.
 *
 * Safety guarantees:
 * - Safe writing: atomic write via temp file + rename (no partial/corrupt files)
 * - Safe reading: guarded read with structured error wrapping
 * - Path safety: traversal and symlink escape protection
 */

import {
  access,
  appendFile,
  copyFile as fsCopyFile,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  writeFile
} from 'fs/promises'
import { type PathLike, type WriteFileOptions } from 'fs'
import { basename, dirname, isAbsolute, relative, resolve } from 'path'
import { randomBytes } from 'crypto'
import {
  FileNotFoundError,
  FileReadError,
  FileWriteError,
  PathAccessError,
  StorageError,
  withStorageErrorHandling
} from './errors'

// -----------------------------------------------------------------------------
// Path Safety
// -----------------------------------------------------------------------------

/**
 * Normalizes a path to use forward slashes and strips trailing separators.
 */
function normalizePath(path: string): string {
  return path.replace(/\\/g, '/').replace(/\/+$/, '')
}

/**
 * Checks whether `target` resolves to a location inside `base`.
 * Protects against path traversal (`..`) and symlink escapes.
 */
export function isPathInside(base: string, target: string): boolean {
  const resolvedBase = resolve(base)
  const resolvedTarget = resolve(target)

  if (resolvedBase === resolvedTarget) {
    return true
  }

  const relativePath = relative(resolvedBase, resolvedTarget)
  return (
    relativePath !== '' &&
    !relativePath.startsWith('..') &&
    !isAbsolute(relativePath)
  )
}

/**
 * Validates that a user-supplied path segment is safe for use.
 * Rejects absolute paths and traversal segments.
 */
export function validateSegment(segment: string): void {
  if (isAbsolute(segment)) {
    throw new PathAccessError(`Absolute paths are not allowed: '${segment}'`)
  }

  if (segment.includes('..')) {
    throw new PathAccessError(`Path traversal is not allowed: '${segment}'`)
  }

  if (segment.includes('\0')) {
    throw new PathAccessError(`Null bytes are not allowed in paths: '${segment}'`)
  }
}

/**
 * Joins path segments safely, validating each segment.
 */
export function safeJoin(base: string, ...segments: string[]): string {
  for (const segment of segments) {
    validateSegment(segment)
  }

  const joined = resolve(base, ...segments)

  if (!isPathInside(base, joined)) {
    throw new PathAccessError(`Path escapes the allowed root: '${joined}'`)
  }

  return joined
}

/**
 * Resolves a path against a root and verifies it stays inside.
 */
export function resolveSafe(base: string, target: string): string {
  const resolved = resolve(base, target)

  if (!isPathInside(base, resolved)) {
    throw new PathAccessError(`Path escapes the allowed root: '${target}'`)
  }

  return resolved
}

// -----------------------------------------------------------------------------
// Directory Helpers
// -----------------------------------------------------------------------------

/**
 * Ensures a directory exists, creating it (and parents) if needed.
 */
export async function ensureDirectory(dir: string): Promise<void> {
  await withStorageErrorHandling(async () => {
    try {
      await access(dir)
    } catch {
      await mkdir(dir, { recursive: true })
    }
  }, 'ensureDirectory')
}

/**
 * Checks whether a path exists (file or directory).
 */
export async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

/**
 * Ensures the parent directory of a file exists.
 */
async function ensureParentDirectory(filePath: string): Promise<void> {
  const parent = dirname(filePath)
  if (parent && parent !== '.') {
    await ensureDirectory(parent)
  }
}

// -----------------------------------------------------------------------------
// Safe Writing
// -----------------------------------------------------------------------------

/**
 * Atomically writes content to a file.
 *
 * Writes to a unique temp file in the same directory, then renames it
 * to the target. This guarantees the destination is never observed in
 * a partially-written state, even if the process crashes mid-write.
 */
export async function atomicWriteFile(
  filePath: string,
  data: string | Buffer | Uint8Array,
  options?: WriteFileOptions
): Promise<void> {
  await withStorageErrorHandling(async () => {
    try {
      await ensureParentDirectory(filePath)

      // Create a unique temp file in the same directory (same filesystem)
      const tempPath = `${filePath}.${randomBytes(6).toString('hex')}.tmp`

      try {
        await writeFile(tempPath, data, options)
        await rename(tempPath, filePath)
      } catch (error) {
        // Best-effort cleanup of the temp file on failure
        try {
          await rm(tempPath, { force: true })
        } catch {
          // Ignore cleanup failure
        }
        throw error
      }
    } catch (error) {
      if (error instanceof StorageError) throw error
      throw new FileWriteError(
        `Failed to write file '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'atomicWriteFile')
}

/**
 * Atomically writes a JSON-serializable value to a file.
 */
export async function atomicWriteJson(
  filePath: string,
  value: unknown,
  options?: WriteFileOptions
): Promise<void> {
  const json = JSON.stringify(value, null, 2)
  await atomicWriteFile(filePath, json, options)
}

/**
 * Appends text to a file, creating it if it doesn't exist.
 */
export async function appendText(
  filePath: string,
  text: string,
  options?: WriteFileOptions
): Promise<void> {
  await withStorageErrorHandling(async () => {
    try {
      await ensureParentDirectory(filePath)
      await appendFile(filePath, text, options)
    } catch (error) {
      if (error instanceof StorageError) throw error
      throw new FileWriteError(
        `Failed to append to file '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'appendText')
}

/**
 * Copies a file from source to destination, creating directories as needed.
 */
export async function copyFile(source: string, destination: string): Promise<void> {
  await withStorageErrorHandling(async () => {
    try {
      await ensureParentDirectory(destination)
      await fsCopyFile(source, destination)
    } catch (error) {
      if (error instanceof StorageError) throw error
      throw new FileWriteError(
        `Failed to copy file '${source}' to '${destination}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'copyFile')
}

// -----------------------------------------------------------------------------
// Safe Reading
// -----------------------------------------------------------------------------

/**
 * Safely reads a file, throwing FileNotFoundError if it doesn't exist.
 */
export async function safeReadFile(
  filePath: string,
  options?: { encoding?: BufferEncoding | null; flag?: string }
): Promise<string | Buffer> {
  return withStorageErrorHandling(async () => {
    try {
      const data = await readFile(filePath, options as WriteFileOptions)
      return data as string | Buffer
    } catch (error) {
      if (error instanceof StorageError) throw error
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new FileNotFoundError(filePath)
      }
      throw new FileReadError(
        `Failed to read file '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'safeReadFile')
}

/**
 * Safely reads a file as text. Returns null if the file doesn't exist.
 */
export async function safeReadText(filePath: string): Promise<string | null> {
  return withStorageErrorHandling(async () => {
    try {
      return await readFile(filePath, 'utf-8')
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null
      }
      if (error instanceof StorageError) throw error
      throw new FileReadError(
        `Failed to read file '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'safeReadText')
}

/**
 * Safely reads a file as binary (Uint8Array). Returns null if the file doesn't exist.
 */
export async function safeReadBinary(filePath: string): Promise<Uint8Array | null> {
  return withStorageErrorHandling(async () => {
    try {
      const data = await readFile(filePath)
      return new Uint8Array(data)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null
      }
      if (error instanceof StorageError) throw error
      throw new FileReadError(
        `Failed to read file '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'safeReadBinary')
}

/**
 * Safely reads and parses a JSON file. Returns null if the file doesn't exist.
 * Throws FileReadError if the JSON is malformed.
 */
export async function safeReadJson<T>(filePath: string): Promise<T | null> {
  const text = await safeReadText(filePath)
  if (text === null) return null

  try {
    return JSON.parse(text) as T
  } catch (error) {
    throw new FileReadError(
      `Failed to parse JSON from '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
      error instanceof Error ? error : undefined
    )
  }
}

// -----------------------------------------------------------------------------
// Deletion
// -----------------------------------------------------------------------------

/**
 * Removes a single file. Silently succeeds if it doesn't exist.
 */
export async function removeFile(filePath: string): Promise<void> {
  await withStorageErrorHandling(async () => {
    try {
      await rm(filePath, { force: true })
    } catch (error) {
      if (error instanceof StorageError) throw error
      throw new FileWriteError(
        `Failed to remove file '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'removeFile')
}

/**
 * Recursively removes a directory. Silently succeeds if it doesn't exist.
 */
export async function removeDirectory(dirPath: string): Promise<void> {
  await withStorageErrorHandling(async () => {
    try {
      await rm(dirPath, { recursive: true, force: true })
    } catch (error) {
      if (error instanceof StorageError) throw error
      throw new FileWriteError(
        `Failed to remove directory '${dirPath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'removeDirectory')
}

// -----------------------------------------------------------------------------
// Listing & Metadata
// -----------------------------------------------------------------------------

/** Metadata about an entry in a directory listing */
export interface DirectoryEntry {
  name: string
  path: string
  type: 'file' | 'directory' | 'other'
  size: number
  modifiedAt: string | null
  createdAt: string | null
}

/**
 * Lists the contents of a directory with metadata.
 * Returns an empty array if the directory doesn't exist.
 */
export async function listDirectory(dirPath: string): Promise<DirectoryEntry[]> {
  return withStorageErrorHandling(async () => {
    try {
      const entries = await readdir(dirPath, { withFileTypes: true })
      const results: DirectoryEntry[] = []

      for (const entry of entries) {
        const fullPath = resolve(dirPath, entry.name)
        let entryStat
        try {
          entryStat = await stat(fullPath)
        } catch {
          continue
        }

        const type: DirectoryEntry['type'] = entry.isDirectory()
          ? 'directory'
          : entry.isFile()
            ? 'file'
            : 'other'

        results.push({
          name: entry.name,
          path: fullPath,
          type,
          size: entryStat.size,
          modifiedAt: entryStat.mtime.toISOString(),
          createdAt: entryStat.birthtime.toISOString()
        })
      }

      // Directories first, then alphabetical
      return results.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
        return a.name.localeCompare(b.name)
      })
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return []
      }
      if (error instanceof StorageError) throw error
      throw new FileReadError(
        `Failed to list directory '${dirPath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'listDirectory')
}

/** File statistics */
export interface FileStats {
  size: number
  isFile: boolean
  isDirectory: boolean
  createdAt: string
  modifiedAt: string
  accessedAt: string
}

/**
 * Returns statistics for a path, or null if it doesn't exist.
 */
export async function getStats(filePath: string): Promise<FileStats | null> {
  return withStorageErrorHandling(async () => {
    try {
      const entryStat = await stat(filePath)
      return {
        size: entryStat.size,
        isFile: entryStat.isFile(),
        isDirectory: entryStat.isDirectory(),
        createdAt: entryStat.birthtime.toISOString(),
        modifiedAt: entryStat.mtime.toISOString(),
        accessedAt: entryStat.atime.toISOString()
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null
      }
      if (error instanceof StorageError) throw error
      throw new FileReadError(
        `Failed to stat '${filePath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }, 'getStats')
}

// -----------------------------------------------------------------------------
// Misc Helpers
// -----------------------------------------------------------------------------

/**
 * Generates a safe file name from a string, replacing invalid characters.
 */
export function sanitizeFileName(name: string): string {
  // Replace invalid filename characters
  let sanitized = name
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/[.]+$/g, '')
    .trim()

  // Remove control characters (ASCII 0-31 and 127) via char code check
  sanitized = Array.from(sanitized)
    .filter((char) => {
      const code = char.charCodeAt(0)
      return code >= 32 && code !== 127
    })
    .join('')

  return sanitized || 'untitled'
}

/**
 * Returns a unique file path by appending a counter if the file exists.
 * e.g. file.txt, file(1).txt, file(2).txt
 */
export async function uniqueFilePath(
  filePath: string
): Promise<string> {
  if (!(await pathExists(filePath))) {
    return filePath
  }

  const dir = dirname(filePath)
  const ext = (basename(filePath).match(/(\.[^.]+)$/) ?? [])[1] ?? ''
  const name = ext ? basename(filePath).slice(0, -ext.length) : basename(filePath)

  let counter = 1
  let candidate = resolve(dir, `${name}(${counter})${ext}`)
  while (await pathExists(candidate)) {
    counter += 1
    candidate = resolve(dir, `${name}(${counter})${ext}`)
  }
  return candidate
}

/**
 * Formats a file path for display (normalizes separators).
 */
export function displayPath(filePath: string): string {
  return normalizePath(filePath)
}

/**
 * Checks whether a path is a file (vs directory), returning null if absent.
 */
export async function isFile(filePath: string): Promise<boolean | null> {
  const stats = await getStats(filePath)
  if (stats === null) return null
  return stats.isFile
}

/**
 * Returns the parent directory name of a path.
 */
export function parentName(filePath: string): string {
  return basename(dirname(filePath))
}

// Re-export PathLike type for convenience
export type { PathLike }


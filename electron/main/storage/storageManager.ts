/**
 * SOLO LEVELING - Storage Manager
 *
 * Centralized file storage manager for the application.
 * Provides namespaced, safe access to the app's file system.
 *
 * Namespaces:
 * - userData  : persistent user data / application files
 * - cache     : temporary cached data (safe to clear)
 * - exports   : user-generated export files
 * - temp      : temporary working files (safe to clear)
 * - backups   : database backups
 * - attachments : user attachments
 * - logs      : application logs
 *
 * Security:
 * - All paths are resolved against namespace roots and validated
 *   to prevent path traversal and symlink escapes.
 * - The renderer never receives raw Node.js access - operations
 *   are exposed via typed IPC handlers in the main process.
 *
 * Mirrors the lifecycle of windowStateManager / dbInitializer:
 * - Call `initialize()` after `app.whenReady()`.
 */

import { app } from 'electron'
import { join } from 'path'
import {
  atomicWriteFile,
  atomicWriteJson,
  copyFile,
  ensureDirectory,
  getStats,
  listDirectory,
  pathExists,
  removeDirectory,
  removeFile,
  safeJoin,
  safeReadBinary,
  safeReadJson,
  safeReadText,
  type DirectoryEntry,
  type FileStats
} from './fileUtils'
import { StorageNotInitializedError } from './errors'

/** Storage namespaces available to the application */
export type StorageNamespace =
  | 'userData'
  | 'cache'
  | 'exports'
  | 'temp'
  | 'backups'
  | 'attachments'
  | 'logs'

/** Options for writing files */
export interface WriteFileOptionsInput {
  encoding?: BufferEncoding | null
  mode?: number
  flag?: string
}

/** Result of a storage initialization */
export interface StorageInitializationResult {
  root: string
  namespaces: Record<StorageNamespace, string>
  created: string[]
  duration: number
}

/**
 * Storage Manager
 *
 * Singleton that manages all file system access for the app.
 */
class StorageManager {
  private initialized = false
  private rootPath = ''
  private namespacePaths: Partial<Record<StorageNamespace, string>> = {}

  /**
   * Initializes the storage manager. Must be called after `app.whenReady()`.
   * Automatically creates all namespace directories.
   */
  async initialize(): Promise<StorageInitializationResult> {
    const startTime = Date.now()
    const created: string[] = []

    this.rootPath = app.getPath('userData')

    const namespaceConfig: Record<StorageNamespace, string> = {
      userData: 'userData',
      cache: 'cache',
      exports: 'exports',
      temp: 'temp',
      backups: 'backups',
      attachments: 'attachments',
      logs: 'logs'
    }

    // Resolve namespace paths
    for (const [namespace, folder] of Object.entries(namespaceConfig) as [
      StorageNamespace,
      string
    ][]) {
      this.namespacePaths[namespace] = join(this.rootPath, folder)
    }

    // Automatically create all namespace folders
    for (const namespace of Object.keys(this.namespacePaths) as StorageNamespace[]) {
      const dir = this.namespacePaths[namespace]!
      const existed = await pathExists(dir)
      await ensureDirectory(dir)
      if (!existed) {
        created.push(namespace)
      }
    }

    this.initialized = true
    const duration = Date.now() - startTime

    console.info(
      `[Storage] Initialized in ${duration}ms (root: ${this.rootPath}, created: ${created.join(', ') || 'none'})`
    )

    return {
      root: this.rootPath,
      namespaces: this.getNamespacePaths(),
      created,
      duration
    }
  }

  /**
   * Returns whether the storage manager has been initialized.
   */
  isInitialized(): boolean {
    return this.initialized
  }

  /**
   * Returns the root storage path.
   */
  getRootPath(): string {
    this.assertInitialized()
    return this.rootPath
  }

  /**
   * Returns the absolute path for a namespace.
   */
  getNamespacePath(namespace: StorageNamespace): string {
    this.assertInitialized()
    const path = this.namespacePaths[namespace]
    if (!path) {
      throw new Error(`Unknown storage namespace: '${namespace}'`)
    }
    return path
  }

  /**
   * Returns all namespace paths.
   */
  getNamespacePaths(): Record<StorageNamespace, string> {
    this.assertInitialized()
    return Object.fromEntries(
      (Object.keys(this.namespacePaths) as StorageNamespace[]).map((ns) => [
        ns,
        this.namespacePaths[ns]!
      ])
    ) as Record<StorageNamespace, string>
  }

  /**
   * Resolves a relative path within a namespace.
   * Throws PathAccessError if the path escapes the namespace root.
   */
  resolve(namespace: StorageNamespace, ...segments: string[]): string {
    const root = this.getNamespacePath(namespace)
    if (segments.length === 0) {
      return root
    }
    return safeJoin(root, ...segments)
  }

  /**
   * Ensures all namespace directories exist (automatic folder creation).
   */
  async ensureDirectories(): Promise<void> {
    this.assertInitialized()
    for (const namespace of Object.keys(this.namespacePaths) as StorageNamespace[]) {
      await ensureDirectory(this.namespacePaths[namespace]!)
    }
  }

  /**
   * Ensures a specific subdirectory exists within a namespace.
   */
  async ensureDir(namespace: StorageNamespace, ...segments: string[]): Promise<string> {
    const dir = this.resolve(namespace, ...segments)
    await ensureDirectory(dir)
    return dir
  }

  /**
   * Checks whether a file/directory exists within a namespace.
   */
  async exists(namespace: StorageNamespace, ...segments: string[]): Promise<boolean> {
    const fullPath = this.resolve(namespace, ...segments)
    return pathExists(fullPath)
  }

  /**
   * Safely reads a file as text within a namespace.
   * Returns null if the file doesn't exist.
   */
  async readFile(namespace: StorageNamespace, ...segments: string[]): Promise<string | null> {
    const fullPath = this.resolve(namespace, ...segments)
    return safeReadText(fullPath)
  }

  /**
   * Safely reads a file as binary within a namespace.
   * Returns null if the file doesn't exist.
   */
  async readBinary(namespace: StorageNamespace, ...segments: string[]): Promise<Uint8Array | null> {
    const fullPath = this.resolve(namespace, ...segments)
    return safeReadBinary(fullPath)
  }

  /**
   * Safely reads and parses a JSON file within a namespace.
   * Returns null if the file doesn't exist.
   */
  async readJson<T>(namespace: StorageNamespace, ...segments: string[]): Promise<T | null> {
    const fullPath = this.resolve(namespace, ...segments)
    return safeReadJson<T>(fullPath)
  }

  /**
   * Atomically writes text to a file within a namespace.
   */
  async writeFile(
    namespace: StorageNamespace,
    data: string | Uint8Array,
    ...segments: string[]
  ): Promise<string> {
    const fullPath = this.resolve(namespace, ...segments)
    await atomicWriteFile(fullPath, data)
    return fullPath
  }

  /**
   * Atomically writes a JSON-serializable value to a file within a namespace.
   */
  async writeJson(
    namespace: StorageNamespace,
    value: unknown,
    ...segments: string[]
  ): Promise<string> {
    const fullPath = this.resolve(namespace, ...segments)
    await atomicWriteJson(fullPath, value)
    return fullPath
  }

  /**
   * Deletes a file within a namespace.
   */
  async delete(namespace: StorageNamespace, ...segments: string[]): Promise<boolean> {
    const fullPath = this.resolve(namespace, ...segments)
    const existed = await pathExists(fullPath)
    await removeFile(fullPath)
    return existed
  }

  /**
   * Lists the contents of a directory within a namespace.
   */
  async list(namespace: StorageNamespace, ...segments: string[]): Promise<DirectoryEntry[]> {
    const dir = this.resolve(namespace, ...segments)
    return listDirectory(dir)
  }

  /**
   * Clears all contents of a directory within a namespace.
   */
  async clear(namespace: StorageNamespace, ...segments: string[]): Promise<number> {
    const dir = this.resolve(namespace, ...segments)
    const entries = await listDirectory(dir)
    for (const entry of entries) {
      if (entry.type === 'directory') {
        await removeDirectory(entry.path)
      } else {
        await removeFile(entry.path)
      }
    }
    return entries.length
  }

  /**
   * Copies a file from one location to another within the storage system.
   * Both source and destination must be within their respective namespace roots.
   */
  async copy(
    sourceNamespace: StorageNamespace,
    sourceSegments: string[],
    destinationNamespace: StorageNamespace,
    destinationSegments: string[]
  ): Promise<string> {
    const sourcePath = this.resolve(sourceNamespace, ...sourceSegments)
    const destinationPath = this.resolve(destinationNamespace, ...destinationSegments)
    await copyFile(sourcePath, destinationPath)
    return destinationPath
  }

  /**
   * Returns statistics for a path within a namespace, or null if it doesn't exist.
   */
  async stats(namespace: StorageNamespace, ...segments: string[]): Promise<FileStats | null> {
    const fullPath = this.resolve(namespace, ...segments)
    return getStats(fullPath)
  }

  /**
   * Clears the temporary namespace (best-effort, safe to call any time).
   */
  async clearTemp(): Promise<number> {
    return this.clear('temp')
  }

  /**
   * Clears the cache namespace (best-effort, safe to call any time).
   */
  async clearCache(): Promise<number> {
    return this.clear('cache')
  }

  /**
   * Returns the size of a namespace in bytes.
   */
  async getNamespaceSize(namespace: StorageNamespace): Promise<number> {
    const entries = await this.list(namespace)
    let total = 0
    for (const entry of entries) {
      if (entry.type === 'directory') {
        // Recursively compute subdirectory size
        const subPath = join(this.getNamespacePath(namespace), entry.name)
        total += await this.getDirectorySize(subPath)
      } else {
        total += entry.size
      }
    }
    return total
  }

  /**
   * Recursively computes the total size of a directory in bytes.
   */
  private async getDirectorySize(dir: string): Promise<number> {
    const entries = await listDirectory(dir)
    let total = 0
    for (const entry of entries) {
      if (entry.type === 'directory') {
        total += await this.getDirectorySize(entry.path)
      } else {
        total += entry.size
      }
    }
    return total
  }

  /**
   * Throws if the storage manager has not been initialized.
   */
  private assertInitialized(): void {
    if (!this.initialized) {
      throw new StorageNotInitializedError()
    }
  }
}

/**
 * Singleton storage manager instance.
 */
export const storageManager = new StorageManager()


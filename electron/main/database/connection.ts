/**
 * Ascendant - SQLite connection.
 *
 * The main process holds a single synchronous better-sqlite3 connection.
 * The renderer never touches it directly: it goes through the whitelisted
 * `database:query` IPC channel.
 */

import Database from 'better-sqlite3'
import { app } from 'electron'
import { mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { DatabaseError } from './errors'
import { runMigrations, SCHEMA_VERSION } from './migrations'

export interface InitializationResult {
  path: string
  created: boolean
  migrationsApplied: number
  version: number
  duration: number
}

/** How long to wait before retrying a database that failed to open */
const RETRY_AFTER_MS = 3000

class DatabaseConnection {
  private db: Database.Database | null = null
  private path = ''
  private lastError: unknown = null
  private lastAttempt = 0

  /** Location of the database file inside the user's app-data folder */
  getPath(): string {
    if (!this.path) {
      this.path = join(app.getPath('userData'), 'data', 'ascendant.db')
    }
    return this.path
  }

  isOpen(): boolean {
    return this.db !== null
  }

  /** Opens the database (creating it if needed) and applies migrations. */
  initialize(): InitializationResult {
    this.lastAttempt = Date.now()
    try {
      const result = this.open()
      this.lastError = null
      return result
    } catch (error) {
      this.lastError = error
      throw error
    }
  }

  private open(): InitializationResult {
    const started = Date.now()
    const path = this.getPath()
    mkdirSync(dirname(path), { recursive: true })

    const db = new Database(path)
    let migrationsApplied: number
    let created: boolean
    try {
      db.pragma('journal_mode = WAL')
      db.pragma('foreign_keys = ON')
      created = (db.pragma('user_version', { simple: true }) as number) === 0
      migrationsApplied = runMigrations(db)
    } catch (error) {
      db.close()
      throw error
    }

    const now = new Date().toISOString()
    db.prepare(
      `INSERT INTO app_meta (key, value, updated_at) VALUES ('created_at', ?, ?)
       ON CONFLICT(key) DO NOTHING`
    ).run(now, now)
    db.prepare(
      `INSERT INTO app_meta (key, value, updated_at) VALUES ('app_version', ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).run(app.getVersion(), now)

    this.db = db
    const result: InitializationResult = {
      path,
      created,
      migrationsApplied,
      version: SCHEMA_VERSION,
      duration: Date.now() - started
    }
    console.info(
      `[Database] Ready in ${result.duration}ms (schema v${result.version}, ` +
        `${migrationsApplied} migration(s) applied)`
    )
    return result
  }

  /**
   * Returns the open connection. If opening failed earlier (for example an
   * antivirus scan briefly locking a file at first launch), tries again.
   */
  get(): Database.Database {
    if (!this.db && Date.now() - this.lastAttempt >= RETRY_AFTER_MS) {
      try {
        this.initialize()
      } catch (error) {
        console.error('[Database] Retry failed:', error)
      }
    }
    if (!this.db) {
      const reason = this.lastError instanceof Error ? `: ${this.lastError.message}` : ''
      throw new DatabaseError(`Database is not available${reason}`, 'DB_NOT_OPEN')
    }
    return this.db
  }

  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }
}

export const dbConnection = new DatabaseConnection()

/** Shorthand used by repositories */
export const db = (): Database.Database => dbConnection.get()

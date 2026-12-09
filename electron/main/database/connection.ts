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

class DatabaseConnection {
  private db: Database.Database | null = null
  private path = ''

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
    const started = Date.now()
    const path = this.getPath()
    mkdirSync(dirname(path), { recursive: true })

    const db = new Database(path)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')

    const created = (db.pragma('user_version', { simple: true }) as number) === 0
    const migrationsApplied = runMigrations(db)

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

  /** Returns the open connection or throws if initialization failed. */
  get(): Database.Database {
    if (!this.db) {
      throw new DatabaseError('Database is not available', 'DB_NOT_OPEN')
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

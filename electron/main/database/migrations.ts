/**
 * Ascendant - Schema migrations.
 *
 * Each migration runs once, in order, inside a transaction. The number of
 * migrations applied is stored in SQLite's `user_version` pragma, so adding
 * a feature means appending a new entry here — never editing an old one.
 */

import type Database from 'better-sqlite3'
import { MigrationError } from './errors'

export interface Migration {
  /** Short description, shown in logs */
  name: string
  /** SQL to apply */
  up: string
}

export const MIGRATIONS: Migration[] = [
  {
    name: 'initial schema',
    up: `
      CREATE TABLE app_meta (
        key        TEXT PRIMARY KEY,
        value      TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE campaigns (
        id          TEXT PRIMARY KEY,
        title       TEXT NOT NULL,
        description TEXT,
        status      TEXT NOT NULL DEFAULT 'active',
        difficulty  TEXT NOT NULL DEFAULT 'normal',
        start_date  TEXT NOT NULL,
        end_date    TEXT,
        created_at  TEXT NOT NULL,
        updated_at  TEXT NOT NULL
      );
      CREATE INDEX idx_campaigns_status ON campaigns (status, created_at);

      CREATE TABLE xp_transactions (
        id             TEXT PRIMARY KEY,
        user_id        TEXT NOT NULL,
        amount         INTEGER NOT NULL,
        source_id      TEXT NOT NULL,
        source_name    TEXT NOT NULL,
        source_base_xp INTEGER NOT NULL DEFAULT 0,
        reason         TEXT,
        multiplier     REAL NOT NULL DEFAULT 1.0,
        created_at     TEXT NOT NULL
      );
      CREATE INDEX idx_xp_transactions_user ON xp_transactions (user_id, created_at);

      CREATE TABLE xp_period_summaries (
        id                TEXT PRIMARY KEY,
        user_id           TEXT NOT NULL,
        period            TEXT NOT NULL,
        period_start      TEXT NOT NULL,
        period_end        TEXT NOT NULL,
        total_xp          INTEGER NOT NULL DEFAULT 0,
        transaction_count INTEGER NOT NULL DEFAULT 0,
        by_source         TEXT NOT NULL DEFAULT '{}',
        created_at        TEXT NOT NULL,
        updated_at        TEXT NOT NULL,
        UNIQUE (user_id, period, period_start)
      );
    `
  }
]

/** Latest schema version this build knows about */
export const SCHEMA_VERSION = MIGRATIONS.length

/**
 * Applies every migration newer than the database's current version.
 * Returns the number of migrations applied.
 */
export function runMigrations(db: Database.Database): number {
  const current = db.pragma('user_version', { simple: true }) as number

  if (current > SCHEMA_VERSION) {
    throw new MigrationError(
      `Database schema version ${current} is newer than this app supports (${SCHEMA_VERSION}). ` +
        'Update Ascendant to open this data.'
    )
  }

  const pending = MIGRATIONS.slice(current)
  pending.forEach((migration, index) => {
    const version = current + index + 1
    try {
      db.transaction(() => {
        db.exec(migration.up)
        db.pragma(`user_version = ${version}`)
      })()
      console.info(`[Database] Applied migration ${version}: ${migration.name}`)
    } catch (error) {
      throw new MigrationError(`Migration ${version} (${migration.name}) failed`, error)
    }
  })

  return pending.length
}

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
  },
  {
    name: 'core loop: quests, habits, focus sessions, journal',
    up: `
      CREATE TABLE quests (
        id            TEXT PRIMARY KEY,
        title         TEXT NOT NULL,
        description   TEXT,
        kind          TEXT NOT NULL DEFAULT 'normal' CHECK (kind IN ('normal', 'penalty')),
        cadence       TEXT NOT NULL DEFAULT 'once' CHECK (cadence IN ('once', 'daily')),
        difficulty    TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard', 'epic')),
        proof         TEXT NOT NULL DEFAULT 'note' CHECK (proof IN ('note', 'timer')),
        focus_minutes INTEGER,
        xp            INTEGER NOT NULL DEFAULT 0,
        status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed', 'archived')),
        due_day       TEXT,
        created_day   TEXT NOT NULL,
        archived_day  TEXT,
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL
      );
      CREATE INDEX idx_quests_status ON quests (status, cadence);

      CREATE TABLE focus_sessions (
        id              TEXT PRIMARY KEY,
        quest_id        TEXT REFERENCES quests (id) ON DELETE SET NULL,
        label           TEXT NOT NULL,
        planned_minutes INTEGER NOT NULL,
        active_seconds  INTEGER NOT NULL DEFAULT 0,
        status          TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'abandoned')),
        xp_awarded      INTEGER NOT NULL DEFAULT 0,
        day             TEXT NOT NULL,
        started_at      TEXT NOT NULL,
        ended_at        TEXT
      );
      CREATE INDEX idx_focus_day ON focus_sessions (day);

      CREATE TABLE quest_completions (
        id               TEXT PRIMARY KEY,
        quest_id         TEXT NOT NULL REFERENCES quests (id) ON DELETE CASCADE,
        day              TEXT NOT NULL,
        note             TEXT,
        focus_session_id TEXT REFERENCES focus_sessions (id) ON DELETE SET NULL,
        xp_awarded       INTEGER NOT NULL DEFAULT 0,
        completed_at     TEXT NOT NULL,
        UNIQUE (quest_id, day)
      );
      CREATE INDEX idx_completions_day ON quest_completions (day);

      CREATE TABLE habits (
        id               TEXT PRIMARY KEY,
        title            TEXT NOT NULL,
        description      TEXT,
        xp               INTEGER NOT NULL DEFAULT 10,
        streak_floor_day TEXT,
        created_day      TEXT NOT NULL,
        archived_day     TEXT,
        created_at       TEXT NOT NULL,
        updated_at       TEXT NOT NULL
      );

      CREATE TABLE habit_checkins (
        id         TEXT PRIMARY KEY,
        habit_id   TEXT NOT NULL REFERENCES habits (id) ON DELETE CASCADE,
        day        TEXT NOT NULL,
        note       TEXT NOT NULL,
        xp_awarded INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        UNIQUE (habit_id, day)
      );

      CREATE TABLE journal_entries (
        id         TEXT PRIMARY KEY,
        day        TEXT NOT NULL,
        title      TEXT NOT NULL DEFAULT '',
        body       TEXT NOT NULL DEFAULT '',
        mood       INTEGER CHECK (mood BETWEEN 1 AND 5),
        xp_awarded INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX idx_journal_day ON journal_entries (day);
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

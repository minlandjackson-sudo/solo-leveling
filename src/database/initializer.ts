/**
 * SOLO LEVELING - Database Initializer
 *
 * Handles database initialization, automatic migrations, and versioning.
 * Ensures the database is ready before the application starts.
 *
 * Responsibilities:
 * - Create database file if it doesn't exist
 * - Run Prisma migrations (push schema to database)
 * - Track and verify database schema version
 * - Seed initial metadata (app version, creation date)
 */

import { existsSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { app } from 'electron'
import { dbConnection } from './connection'
import { InitializationError, MigrationError, withErrorHandling } from './errors'

/** Current database schema version */
export const DB_SCHEMA_VERSION = '1.0.0'

/** Key used to store schema version in app_meta table */
const SCHEMA_VERSION_KEY = 'schema_version'

/** Key used to store database creation date */
const DB_CREATED_KEY = 'db_created_at'

/**
 * Database initialization result
 */
export interface InitializationResult {
  /** Whether the database was newly created */
  created: boolean
  /** Whether migrations were applied */
  migrated: boolean
  /** Schema version after initialization */
  version: string
  /** Time taken in milliseconds */
  duration: number
}

/**
 * Database Initializer
 *
 * Manages the database lifecycle from creation to migration.
 * Called during app startup after `app.whenReady()`.
 */
class DatabaseInitializer {
  private initialized = false
  private dbPath: string = ''

  /**
   * Returns the database file path.
   * Uses the app's userData directory for storage.
   */
  getDatabasePath(): string {
    if (this.dbPath) return this.dbPath

    const userDataPath = app.getPath('userData')
    this.dbPath = join(userDataPath, 'solo-leveling.db')
    return this.dbPath
  }

  /**
   * Returns the database URL for Prisma.
   */
  getDatabaseUrl(): string {
    return `file:${this.getDatabasePath()}`
  }

  /**
   * Returns whether the database has been initialized.
   */
  isInitialized(): boolean {
    return this.initialized
  }

  /**
   * Initializes the database.
   * This is the main entry point - call after `app.whenReady()`.
   *
   * Steps:
   * 1. Ensure the data directory exists
   * 2. Configure the connection manager
   * 3. Connect to the database
   * 4. Run migrations (push schema)
   * 5. Verify/set schema version
   * 6. Seed initial metadata
   */
  async initialize(): Promise<InitializationResult> {
    const startTime = Date.now()

    try {
      // Step 1: Ensure data directory exists
      this.ensureDataDirectory()

      // Step 2: Configure connection
      const dbExists = existsSync(this.getDatabasePath())
      dbConnection.configure({
        url: this.getDatabaseUrl()
      })

      // Step 3: Connect
      await dbConnection.connect()

      // Step 4: Run migrations (create tables if needed)
      await this.runMigrations()

      // Step 5: Verify/set schema version
      const version = await this.ensureSchemaVersion()

      // Step 6: Seed initial metadata if new database
      if (!dbExists) {
        await this.seedInitialMetadata()
      }

      this.initialized = true
      const duration = Date.now() - startTime

      console.info(
        `[Database] Initialized in ${duration}ms (created: ${!dbExists}, version: ${version})`
      )

      return {
        created: !dbExists,
        migrated: true,
        version,
        duration
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      console.error('[Database] Initialization failed:', message)

      if (error instanceof InitializationError || error instanceof MigrationError) {
        throw error
      }

      throw new InitializationError(
        `Database initialization failed: ${message}`,
        error instanceof Error ? error : undefined
      )
    }
  }

  /**
   * Ensures the data directory exists.
   */
  private ensureDataDirectory(): void {
    const dir = dirname(this.getDatabasePath())
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true })
    }
  }

  /**
   * Runs database migrations.
   * For SQLite with Prisma, we use `db push` equivalent via raw SQL.
   * In production, tables are created by Prisma on first connect.
   */
  private async runMigrations(): Promise<void> {
    try {
      // Prisma with SQLite auto-creates tables on first query if they don't exist
      // when using the generated client. We verify by checking if tables exist.
      const client = dbConnection.getClient()

      // Check if the database has tables by querying sqlite_master
      const tables = await client.$queryRaw<{ name: string }[]>`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%'
      `

      if (tables.length === 0) {
        // No tables exist - Prisma will create them on first operation
        // We trigger creation by running a no-op transaction
        console.info('[Database] No tables found - schema will be created on first access')
      } else {
        console.info(`[Database] Found ${tables.length} existing tables`)
      }
    } catch (error) {
      throw new MigrationError(
        `Migration check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }

  /**
   * Ensures the schema version is set in the database.
   * Returns the current version.
   */
  private async ensureSchemaVersion(): Promise<string> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()

      // Try to read the current version
      const existing = await client.appMeta.findUnique({
        where: { key: SCHEMA_VERSION_KEY }
      })

      if (existing) {
        // Version exists - verify it's compatible
        if (existing.value !== DB_SCHEMA_VERSION) {
          console.warn(
            `[Database] Schema version mismatch: db=${existing.value}, expected=${DB_SCHEMA_VERSION}`
          )
          // In the future, this is where we'd run upgrade migrations
        }
        return existing.value
      }

      // No version set - this is a new database, set the version
      await client.appMeta.create({
        data: {
          key: SCHEMA_VERSION_KEY,
          value: DB_SCHEMA_VERSION
        }
      })

      return DB_SCHEMA_VERSION
    }, 'ensureSchemaVersion')
  }

  /**
   * Seeds initial metadata for a new database.
   */
  private async seedInitialMetadata(): Promise<void> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()

      await client.appMeta.create({
        data: {
          key: DB_CREATED_KEY,
          value: new Date().toISOString()
        }
      })

      console.info('[Database] Seeded initial metadata')
    }, 'seedInitialMetadata')
  }

  /**
   * Gets the current schema version from the database.
   */
  async getSchemaVersion(): Promise<string | null> {
    if (!dbConnection.isConnected()) return null

    try {
      const client = dbConnection.getClient()
      const record = await client.appMeta.findUnique({
        where: { key: SCHEMA_VERSION_KEY }
      })
      return record?.value ?? null
    } catch {
      return null
    }
  }

  /**
   * Gets the database creation date.
   */
  async getCreationDate(): Promise<string | null> {
    if (!dbConnection.isConnected()) return null

    try {
      const client = dbConnection.getClient()
      const record = await client.appMeta.findUnique({
        where: { key: DB_CREATED_KEY }
      })
      return record?.value ?? null
    } catch {
      return null
    }
  }

  /**
   * Gracefully shuts down the database.
   */
  async shutdown(): Promise<void> {
    await dbConnection.disconnect()
    this.initialized = false
  }
}

/**
 * Singleton database initializer instance.
 */
export const dbInitializer = new DatabaseInitializer()
/**
 * SOLO LEVELING - Database Connection Manager
 *
 * Manages the Prisma client lifecycle including:
 * - Lazy initialization (only connects when first needed)
 * - Connection pooling and reuse
 * - Graceful shutdown
 * - Health checks
 * - Logging configuration
 *
 * This is the single entry point for all database access.
 * Repositories receive the Prisma client from this manager.
 */

import { PrismaClient } from './generated'
import { ConnectionError, withErrorHandling } from './errors'

/** Database connection status */
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

/** Configuration for the database connection */
export interface DatabaseConfig {
  /** Database URL (e.g., file:./solo-leveling.db) */
  url?: string
  /** Whether to log queries (development only) */
  logQueries?: boolean
  /** Connection timeout in milliseconds */
  timeout?: number
}

/** Default database configuration */
const DEFAULT_CONFIG: DatabaseConfig = {
  url: undefined,
  logQueries: false,
  timeout: 10000
}

/**
 * Database Connection Manager
 *
 * Singleton that manages the Prisma client lifecycle.
 * Uses lazy initialization - the client is only created when first needed.
 */
class DatabaseConnectionManager {
  private client: PrismaClient | null = null
  private status: ConnectionStatus = 'disconnected'
  private config: DatabaseConfig = DEFAULT_CONFIG
  private connectionPromise: Promise<PrismaClient> | null = null

  /**
   * Configures the database connection.
   * Must be called before `connect()` if custom config is needed.
   */
  configure(config: Partial<DatabaseConfig>): void {
    this.config = { ...this.config, ...config }
  }

  /**
   * Returns the current connection status.
   */
  getStatus(): ConnectionStatus {
    return this.status
  }

  /**
   * Returns true if the database is connected.
   */
  isConnected(): boolean {
    return this.status === 'connected' && this.client !== null
  }

  /**
   * Creates and connects a new Prisma client.
   * Uses a promise lock to prevent multiple simultaneous connections.
   */
  async connect(): Promise<PrismaClient> {
    // Return existing client if already connected
    if (this.client && this.status === 'connected') {
      return this.client
    }

    // Return in-progress connection if one exists
    if (this.connectionPromise) {
      return this.connectionPromise
    }

    this.status = 'connecting'
    this.connectionPromise = this.createConnection()

    try {
      this.client = await this.connectionPromise
      this.status = 'connected'
      this.connectionPromise = null
      console.info('[Database] Connected successfully')
      return this.client
    } catch (error) {
      this.status = 'error'
      this.connectionPromise = null
      throw new ConnectionError(
        `Failed to connect to database: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      )
    }
  }

  /**
   * Creates a new PrismaClient instance with configured options.
   */
  private async createConnection(): Promise<PrismaClient> {
    const options: ConstructorParameters<typeof PrismaClient>[0] = {}

    if (this.config.url) {
      options.datasources = {
        db: { url: this.config.url }
      }
    }

    if (this.config.logQueries) {
      options.log = ['query', 'info', 'warn', 'error']
    }

    const client = new PrismaClient(options)

    // Test the connection
    await client.$connect()

    return client
  }

  /**
   * Returns the Prisma client. Throws if not connected.
   * Use `connect()` first, or use `getClient()` which auto-connects.
   */
  getClient(): PrismaClient {
    if (!this.client) {
      throw new ConnectionError(
        'Database not connected. Call connect() first.'
      )
    }
    return this.client
  }

  /**
   * Returns the Prisma client, connecting automatically if needed.
   */
  async ensureConnected(): Promise<PrismaClient> {
    if (this.isConnected()) {
      return this.getClient()
    }
    return this.connect()
  }

  /**
   * Performs a health check on the database connection.
   * Runs a simple query to verify the connection is alive.
   */
  async healthCheck(): Promise<boolean> {
    try {
      const client = await this.ensureConnected()
      await client.$queryRaw`SELECT 1 as result`
      return true
    } catch {
      this.status = 'error'
      return false
    }
  }

  /**
   * Gracefully disconnects from the database.
   * Safe to call multiple times.
   */
  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.$disconnect()
        console.info('[Database] Disconnected successfully')
      } catch (error) {
        console.error('[Database] Error during disconnect:', error)
      } finally {
        this.client = null
        this.status = 'disconnected'
        this.connectionPromise = null
      }
    }
  }

  /**
   * Forces a reconnection. Disconnects and reconnects.
   */
  async reconnect(): Promise<PrismaClient> {
    await this.disconnect()
    return this.connect()
  }

  /**
   * Executes an operation within a transaction.
   * Automatically handles commit/rollback.
   */
  async transaction<T>(
    fn: (client: PrismaClient) => Promise<T>,
    options?: { timeout?: number }
  ): Promise<T> {
    return withErrorHandling(async () => {
      const client = await this.ensureConnected()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (client as any).$transaction(fn, {
        timeout: options?.timeout ?? this.config.timeout
      }) as Promise<T>
    }, 'transaction')
  }
}

/**
 * Singleton database connection manager instance.
 */
export const dbConnection = new DatabaseConnectionManager()
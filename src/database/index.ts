/**
 * SOLO LEVELING - Database Layer Barrel Exports
 *
 * Central export point for all database infrastructure.
 *
 * @example
 * ```ts
 * import { dbConnection, dbInitializer, BaseRepository } from '@/database'
 * import type { PrismaClient } from '@/database'
 * ```
 */

// Connection manager
export { dbConnection } from './connection'
export type { DatabaseConfig, ConnectionStatus } from './connection'

// Initializer & versioning
export { dbInitializer, DB_SCHEMA_VERSION } from './initializer'
export type { InitializationResult } from './initializer'

// Error handling
export {
  DatabaseError,
  ConnectionError,
  InitializationError,
  MigrationError,
  NotFoundError,
  ValidationError,
  UniqueConstraintError,
  wrapDatabaseError,
  withErrorHandling
} from './errors'

// Repository pattern
export { BaseRepository } from './repository'
export type { FindOptions } from './repository'

// XP Repositories
export {
  XPTransactionRepository,
  XPPeriodSummaryRepository,
  xpTransactionRepository,
  xpPeriodSummaryRepository
} from './repositories/xp-repository'
export type {
  XPTransactionCreateInput,
  XPTransactionQueryOptions,
  XPPeriodSummaryCreateInput,
  XPPeriodSummaryQueryOptions
} from './repositories/xp-repository'

// Campaign Repository
export {
  CampaignRepository,
  campaignRepository
} from './repositories/campaign-repository'
export type {
  CampaignCreateInput,
  CampaignUpdateInput,
  CampaignQueryOptions,
  Campaign as CampaignRecord
} from './repositories/campaign-repository'

// Prisma client (re-exported for type access)
export { PrismaClient } from './generated'
export type {
  User,
  UserSettings,
  UserPreferences,
  AppMeta,
  XpTransaction,
  XpPeriodSummary,
  Campaign
} from './generated'
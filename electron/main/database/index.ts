/**
 * Ascendant - Database layer (main process only).
 */

export { dbConnection } from './connection'
export type { InitializationResult } from './connection'
export { SCHEMA_VERSION } from './migrations'
export { DatabaseError, NotFoundError, ValidationError, MigrationError } from './errors'
export { campaignRepository } from './repositories/campaigns'
export { xpTransactionRepository, xpPeriodSummaryRepository } from './repositories/xp'
export { handleDatabaseQuery } from './dispatch'

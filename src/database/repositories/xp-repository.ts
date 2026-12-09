/**
 * SOLO LEVELING - XP Repository
 *
 * Database operations for XP transactions and period summaries.
 * Extends the BaseRepository pattern for XP domain models.
 */

import { dbConnection } from '../connection'
import { withErrorHandling } from '../errors'
import type { FindOptions } from '../repository';
import { BaseRepository } from '../repository'
import type { ID, ISODateString } from '../../types'
import type { XPTransaction, XPPeriodSummary, XPSource } from '../../modules/player/types'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export interface XPTransactionCreateInput {
  userId: ID
  amount: number
  sourceId: string
  sourceName: string
  sourceBaseXP: number
  reason?: string
  multiplier?: number
  createdAt?: ISODateString
}

export interface XPTransactionQueryOptions extends FindOptions {
  userId?: ID
  sourceId?: string
  startDate?: ISODateString
  endDate?: ISODateString
  limit?: number
}

export interface XPPeriodSummaryCreateInput {
  userId: ID
  period: 'day' | 'week' | 'month'
  periodStart: ISODateString
  periodEnd: ISODateString
  totalXP: number
  transactionCount: number
  bySource: Record<ID, number>
}

export interface XPPeriodSummaryQueryOptions extends FindOptions {
  userId?: ID
  period?: 'day' | 'week' | 'month'
  startDate?: ISODateString
  endDate?: ISODateString
  limit?: number
}

// -----------------------------------------------------------------------------
// XP Transaction Repository
// -----------------------------------------------------------------------------

export class XPTransactionRepository extends BaseRepository<any, 'xpTransaction'> {
  constructor() {
    super('xpTransaction', 'XPTransaction')
  }

  protected getDelegate(): any {
    return dbConnection.getClient().xpTransaction
  }

  /**
   * Creates a new XP transaction record.
   */
  async createTransaction(input: XPTransactionCreateInput): Promise<XPTransaction> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const record = await client.xpTransaction.create({
        data: {
          userId: input.userId,
          amount: input.amount,
          sourceId: input.sourceId,
          sourceName: input.sourceName,
          sourceBaseXP: input.sourceBaseXP,
          reason: input.reason,
          multiplier: input.multiplier ?? 1.0,
          createdAt: input.createdAt ? new Date(input.createdAt) : new Date()
        }
      })

      return this.mapToTransaction(record)
    }, 'XPTransactionRepository.createTransaction')
  }

  /**
   * Finds transactions for a user with optional filters.
   */
  async findTransactions(options: XPTransactionQueryOptions = {}): Promise<XPTransaction[]> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const where: any = {}

      if (options.userId) where.userId = options.userId
      if (options.sourceId) where.sourceId = options.sourceId
      if (options.startDate || options.endDate) {
        where.createdAt = {}
        if (options.startDate) where.createdAt.gte = new Date(options.startDate)
        if (options.endDate) where.createdAt.lte = new Date(options.endDate)
      }

      const records = await client.xpTransaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: options.limit,
        skip: options.skip
      })

      return records.map(this.mapToTransaction)
    }, 'XPTransactionRepository.findTransactions')
  }

  /**
   * Finds the most recent transactions for a user.
   */
  async findRecentTransactions(userId: ID, limit = 50): Promise<XPTransaction[]> {
    return this.findTransactions({ userId, limit })
  }

  /**
   * Counts transactions for a user.
   */
  async countTransactions(userId: ID): Promise<number> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      return client.xpTransaction.count({ where: { userId } })
    }, 'XPTransactionRepository.countTransactions')
  }

  /**
   * Deletes all transactions for a user (e.g., on reset).
   */
  async deleteAllForUser(userId: ID): Promise<number> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const result = await client.xpTransaction.deleteMany({ where: { userId } })
      return result.count
    }, 'XPTransactionRepository.deleteAllForUser')
  }

  /**
   * Maps a Prisma record to the XPTransaction domain type.
   */
  private mapToTransaction(record: any): XPTransaction {
    const source: XPSource = {
      id: record.sourceId,
      name: record.sourceName,
      baseXP: record.sourceBaseXP
    }

    return {
      id: record.id,
      amount: record.amount,
      source,
      reason: record.reason ?? undefined,
      multiplier: record.multiplier,
      createdAt: record.createdAt.toISOString() as ISODateString
    }
  }
}

// -----------------------------------------------------------------------------
// XP Period Summary Repository
// -----------------------------------------------------------------------------

export class XPPeriodSummaryRepository extends BaseRepository<any, 'xpPeriodSummary'> {
  constructor() {
    super('xpPeriodSummary', 'XPPeriodSummary')
  }

  protected getDelegate(): any {
    return dbConnection.getClient().xpPeriodSummary
  }

  /**
   * Upserts a period summary (create or update if exists).
   */
  async upsertSummary(input: XPPeriodSummaryCreateInput): Promise<XPPeriodSummary> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const bySourceJson = JSON.stringify(input.bySource)

      const record = await client.xpPeriodSummary.upsert({
        where: {
          userId_period_periodStart: {
            userId: input.userId,
            period: input.period,
            periodStart: new Date(input.periodStart)
          }
        },
        create: {
          userId: input.userId,
          period: input.period,
          periodStart: new Date(input.periodStart),
          periodEnd: new Date(input.periodEnd),
          totalXP: input.totalXP,
          transactionCount: input.transactionCount,
          bySource: bySourceJson
        },
        update: {
          totalXP: input.totalXP,
          transactionCount: input.transactionCount,
          bySource: bySourceJson,
          updatedAt: new Date()
        }
      })

      return this.mapToSummary(record)
    }, 'XPPeriodSummaryRepository.upsertSummary')
  }

  /**
   * Finds period summaries for a user.
   */
  async findSummaries(options: XPPeriodSummaryQueryOptions = {}): Promise<XPPeriodSummary[]> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const where: any = {}

      if (options.userId) where.userId = options.userId
      if (options.period) where.period = options.period
      if (options.startDate || options.endDate) {
        where.periodStart = {}
        if (options.startDate) where.periodStart.gte = new Date(options.startDate)
        if (options.endDate) where.periodStart.lte = new Date(options.endDate)
      }

      const records = await client.xpPeriodSummary.findMany({
        where,
        orderBy: { periodStart: 'desc' },
        take: options.limit,
        skip: options.skip
      })

      return records.map(this.mapToSummary)
    }, 'XPPeriodSummaryRepository.findSummaries')
  }

  /**
   * Deletes all summaries for a user.
   */
  async deleteAllForUser(userId: ID): Promise<number> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const result = await client.xpPeriodSummary.deleteMany({ where: { userId } })
      return result.count
    }, 'XPPeriodSummaryRepository.deleteAllForUser')
  }

  /**
   * Maps a Prisma record to the XPPeriodSummary domain type.
   */
  private mapToSummary(record: any): XPPeriodSummary {
    let bySource: Record<ID, number> = {}
    try {
      bySource = JSON.parse(record.bySource) as Record<ID, number>
    } catch {
      bySource = {}
    }

    return {
      id: record.id,
      label: record.period.charAt(0).toUpperCase() + record.period.slice(1),
      periodStart: record.periodStart.toISOString() as ISODateString,
      periodEnd: record.periodEnd.toISOString() as ISODateString,
      totalXP: record.totalXP,
      transactionCount: record.transactionCount,
      bySource
    }
  }
}

// -----------------------------------------------------------------------------
// Singleton Instances
// -----------------------------------------------------------------------------

export const xpTransactionRepository = new XPTransactionRepository()
export const xpPeriodSummaryRepository = new XPPeriodSummaryRepository()

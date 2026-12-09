/**
 * Ascendant - XP transaction and period-summary repositories.
 */

import { randomUUID } from 'crypto'
import type {
  XPPeriodSummaryCreateInput,
  XPPeriodSummaryDTO,
  XPPeriodSummaryQueryOptions,
  XPTransactionCreateInput,
  XPTransactionDTO,
  XPTransactionQueryOptions
} from '../../../../shared/database'
import { db } from '../connection'
import { ValidationError } from '../errors'

interface TransactionRow {
  id: string
  amount: number
  source_id: string
  source_name: string
  source_base_xp: number
  reason: string | null
  multiplier: number
  created_at: string
}

interface SummaryRow {
  id: string
  period: string
  period_start: string
  period_end: string
  total_xp: number
  transaction_count: number
  by_source: string
}

function toTransaction(row: TransactionRow): XPTransactionDTO {
  return {
    id: row.id,
    amount: row.amount,
    source: { id: row.source_id, name: row.source_name, baseXP: row.source_base_xp },
    reason: row.reason ?? undefined,
    multiplier: row.multiplier,
    createdAt: row.created_at
  }
}

function toSummary(row: SummaryRow): XPPeriodSummaryDTO {
  let bySource: Record<string, number> = {}
  try {
    bySource = JSON.parse(row.by_source) as Record<string, number>
  } catch {
    bySource = {}
  }
  return {
    id: row.id,
    label: row.period.charAt(0).toUpperCase() + row.period.slice(1),
    periodStart: row.period_start,
    periodEnd: row.period_end,
    totalXP: row.total_xp,
    transactionCount: row.transaction_count,
    bySource
  }
}

export const xpTransactionRepository = {
  list(options: XPTransactionQueryOptions = {}): XPTransactionDTO[] {
    const clauses: string[] = []
    const params: unknown[] = []
    if (options.userId) {
      clauses.push('user_id = ?')
      params.push(options.userId)
    }
    if (options.sourceId) {
      clauses.push('source_id = ?')
      params.push(options.sourceId)
    }
    if (options.startDate) {
      clauses.push('created_at >= ?')
      params.push(options.startDate)
    }
    if (options.endDate) {
      clauses.push('created_at <= ?')
      params.push(options.endDate)
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
    const rows = db()
      .prepare(
        `SELECT * FROM xp_transactions ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, options.limit ?? -1, options.skip ?? 0) as TransactionRow[]
    return rows.map(toTransaction)
  },

  recent(userId: string, limit = 50): XPTransactionDTO[] {
    return this.list({ userId, limit })
  },

  create(input: XPTransactionCreateInput): XPTransactionDTO {
    if (!input?.userId || !Number.isFinite(input.amount)) {
      throw new ValidationError('XP transaction needs a userId and a numeric amount')
    }
    const id = input.id ?? randomUUID()
    const createdAt = input.createdAt ?? new Date().toISOString()
    db()
      .prepare(
        `INSERT OR IGNORE INTO xp_transactions
           (id, user_id, amount, source_id, source_name, source_base_xp, reason, multiplier, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.userId,
        Math.round(input.amount),
        input.sourceId,
        input.sourceName,
        input.sourceBaseXP ?? 0,
        input.reason ?? null,
        input.multiplier ?? 1,
        createdAt
      )
    const row = db().prepare('SELECT * FROM xp_transactions WHERE id = ?').get(id) as TransactionRow
    return toTransaction(row)
  },

  /** Bulk import (one transaction); existing ids are skipped */
  importMany(inputs: XPTransactionCreateInput[]): number {
    const insert = db().transaction((rows: XPTransactionCreateInput[]) => {
      let added = 0
      for (const row of rows) {
        const before = this.count(row.userId)
        this.create(row)
        if (this.count(row.userId) > before) added += 1
      }
      return added
    })
    return insert(inputs)
  },

  count(userId: string): number {
    const row = db()
      .prepare('SELECT COUNT(*) AS n FROM xp_transactions WHERE user_id = ?')
      .get(userId) as { n: number }
    return row.n
  },

  deleteAllForUser(userId: string): number {
    return db().prepare('DELETE FROM xp_transactions WHERE user_id = ?').run(userId).changes
  }
}

export const xpPeriodSummaryRepository = {
  list(options: XPPeriodSummaryQueryOptions = {}): XPPeriodSummaryDTO[] {
    const clauses: string[] = []
    const params: unknown[] = []
    if (options.userId) {
      clauses.push('user_id = ?')
      params.push(options.userId)
    }
    if (options.period) {
      clauses.push('period = ?')
      params.push(options.period)
    }
    if (options.startDate) {
      clauses.push('period_start >= ?')
      params.push(options.startDate)
    }
    if (options.endDate) {
      clauses.push('period_start <= ?')
      params.push(options.endDate)
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
    const rows = db()
      .prepare(
        `SELECT * FROM xp_period_summaries ${where} ORDER BY period_start DESC LIMIT ? OFFSET ?`
      )
      .all(...params, options.limit ?? -1, options.skip ?? 0) as SummaryRow[]
    return rows.map(toSummary)
  },

  upsert(input: XPPeriodSummaryCreateInput): XPPeriodSummaryDTO {
    const now = new Date().toISOString()
    db()
      .prepare(
        `INSERT INTO xp_period_summaries
           (id, user_id, period, period_start, period_end, total_xp, transaction_count, by_source, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (user_id, period, period_start) DO UPDATE SET
           period_end = excluded.period_end,
           total_xp = excluded.total_xp,
           transaction_count = excluded.transaction_count,
           by_source = excluded.by_source,
           updated_at = excluded.updated_at`
      )
      .run(
        randomUUID(),
        input.userId,
        input.period,
        input.periodStart,
        input.periodEnd,
        input.totalXP,
        input.transactionCount,
        JSON.stringify(input.bySource ?? {}),
        now,
        now
      )
    const row = db()
      .prepare(
        'SELECT * FROM xp_period_summaries WHERE user_id = ? AND period = ? AND period_start = ?'
      )
      .get(input.userId, input.period, input.periodStart) as SummaryRow
    return toSummary(row)
  }
}

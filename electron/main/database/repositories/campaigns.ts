/**
 * Ascendant - Campaign repository.
 */

import { randomUUID } from 'crypto'
import type {
  CampaignCreateInput,
  CampaignDTO,
  CampaignQueryOptions,
  CampaignUpdateInput
} from '../../../../shared/database'
import { db } from '../connection'
import { NotFoundError, ValidationError } from '../errors'

interface CampaignRow {
  id: string
  title: string
  description: string | null
  status: CampaignDTO['status']
  difficulty: CampaignDTO['difficulty']
  start_date: string
  end_date: string | null
  created_at: string
  updated_at: string
}

const ORDER_COLUMNS = { createdAt: 'created_at', startDate: 'start_date', title: 'title' } as const

function toDTO(row: CampaignRow): CampaignDTO {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    difficulty: row.difficulty,
    startDate: row.start_date,
    endDate: row.end_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function buildWhere(options: CampaignQueryOptions): { sql: string; params: unknown[] } {
  const clauses: string[] = []
  const params: unknown[] = []
  if (options.status && options.status !== 'all') {
    clauses.push('status = ?')
    params.push(options.status)
  }
  if (options.difficulty && options.difficulty !== 'all') {
    clauses.push('difficulty = ?')
    params.push(options.difficulty)
  }
  if (options.startDateFrom) {
    clauses.push('start_date >= ?')
    params.push(options.startDateFrom)
  }
  if (options.startDateTo) {
    clauses.push('start_date <= ?')
    params.push(options.startDateTo)
  }
  if (options.searchQuery) {
    clauses.push('title LIKE ?')
    params.push(`%${options.searchQuery}%`)
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params }
}

export const campaignRepository = {
  list(options: CampaignQueryOptions = {}): CampaignDTO[] {
    const { sql, params } = buildWhere(options)
    const column = ORDER_COLUMNS[options.orderBy ?? 'createdAt'] ?? 'created_at'
    const direction = options.orderDirection === 'asc' ? 'ASC' : 'DESC'
    const rows = db()
      .prepare(`SELECT * FROM campaigns ${sql} ORDER BY ${column} ${direction} LIMIT ? OFFSET ?`)
      .all(...params, options.take ?? -1, options.skip ?? 0) as CampaignRow[]
    return rows.map(toDTO)
  },

  count(options: CampaignQueryOptions = {}): number {
    const { sql, params } = buildWhere(options)
    const row = db().prepare(`SELECT COUNT(*) AS n FROM campaigns ${sql}`).get(...params) as {
      n: number
    }
    return row.n
  },

  get(id: string): CampaignDTO | null {
    const row = db().prepare('SELECT * FROM campaigns WHERE id = ?').get(id) as
      | CampaignRow
      | undefined
    return row ? toDTO(row) : null
  },

  create(input: CampaignCreateInput): CampaignDTO {
    if (!input?.title?.trim()) throw new ValidationError('Campaign title is required')
    const now = new Date().toISOString()
    const id = randomUUID()
    db()
      .prepare(
        `INSERT INTO campaigns (id, title, description, status, difficulty, start_date, end_date, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.title.trim(),
        input.description ?? null,
        input.status ?? 'active',
        input.difficulty ?? 'normal',
        input.startDate ?? now,
        input.endDate ?? null,
        now,
        now
      )
    return this.get(id) as CampaignDTO
  },

  update(id: string, input: CampaignUpdateInput): CampaignDTO {
    const existing = this.get(id)
    if (!existing) throw new NotFoundError('Campaign', id)
    const next = { ...existing, ...input, updatedAt: new Date().toISOString() }
    db()
      .prepare(
        `UPDATE campaigns SET title = ?, description = ?, status = ?, difficulty = ?,
           start_date = ?, end_date = ?, updated_at = ? WHERE id = ?`
      )
      .run(
        next.title,
        next.description ?? null,
        next.status,
        next.difficulty,
        next.startDate,
        next.endDate ?? null,
        next.updatedAt,
        id
      )
    return this.get(id) as CampaignDTO
  },

  delete(id: string): CampaignDTO {
    const existing = this.get(id)
    if (!existing) throw new NotFoundError('Campaign', id)
    db().prepare('DELETE FROM campaigns WHERE id = ?').run(id)
    return existing
  },

  deleteMany(ids: string[]): number {
    const statement = db().prepare('DELETE FROM campaigns WHERE id = ?')
    const run = db().transaction((list: string[]) =>
      list.reduce((total, id) => total + statement.run(id).changes, 0)
    )
    return run(ids)
  }
}

/**
 * Ascendant - Helpers shared by the core-loop services (main process).
 */

import { randomUUID } from 'crypto'
import type { XPTransactionDTO } from '../../../shared/database'
import { LOCAL_USER_ID, toDayKey, type DayKey } from '../../../shared/core/rules'
import { db } from '../database/connection'
import { NotFoundError, ValidationError } from '../database/errors'

export const newId = (): string => randomUUID()
export const nowIso = (): string => new Date().toISOString()
export const today = (): DayKey => toDayKey(new Date())

export function requireText(value: unknown, name: string, max = 200): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`${name} is required`)
  }
  const text = value.trim()
  if (text.length > max) throw new ValidationError(`${name} must be at most ${max} characters`)
  return text
}

export function optionalText(value: unknown, max = 2000): string | null {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') throw new ValidationError('Expected text')
  const text = value.trim()
  if (text.length > max) throw new ValidationError(`Text must be at most ${max} characters`)
  return text.length ? text : null
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], name: string): T {
  if (typeof value === 'string' && (allowed as readonly string[]).includes(value)) return value as T
  throw new ValidationError(`${name} must be one of: ${allowed.join(', ')}`)
}

export function mustExist<T>(row: T | undefined, what: string, id = ''): T {
  if (!row) throw new NotFoundError(what, id)
  return row
}

// -----------------------------------------------------------------------------
// App meta (small key/value settings)
// -----------------------------------------------------------------------------

export function getMeta(key: string): string | null {
  const row = db().prepare('SELECT value FROM app_meta WHERE key = ?').get(key) as { value: string } | undefined
  return row?.value ?? null
}

export function setMeta(key: string, value: string): void {
  db()
    .prepare(
      `INSERT INTO app_meta (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    )
    .run(key, value, nowIso())
}

// -----------------------------------------------------------------------------
// XP
// -----------------------------------------------------------------------------

/**
 * Writes an XP transaction. Call inside the same db().transaction as the
 * action that earned it, so XP and the action are saved together or not at all.
 */
export function recordXP(input: { amount: number; sourceId: string; sourceName: string; reason: string }): XPTransactionDTO | null {
  const amount = Math.round(input.amount)
  if (amount === 0) return null
  const id = newId()
  const createdAt = nowIso()
  db()
    .prepare(
      `INSERT INTO xp_transactions
         (id, user_id, amount, source_id, source_name, source_base_xp, reason, multiplier, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
    .run(id, LOCAL_USER_ID, amount, input.sourceId, input.sourceName, amount, input.reason, createdAt)
  return {
    id,
    amount,
    source: { id: input.sourceId, name: input.sourceName, baseXP: amount },
    reason: input.reason,
    multiplier: 1,
    createdAt
  }
}

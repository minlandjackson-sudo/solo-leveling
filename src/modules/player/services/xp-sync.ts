/**
 * Ascendant - Keeps the in-memory XP engine and SQLite in step.
 *
 * SQLite is the source of truth for XP:
 *  - at startup the XP engine is loaded from the database (XP that older
 *    versions kept only in localStorage is imported once);
 *  - XP the database records itself (quests, habits, focus, journal) is
 *    applied to the engine with `ingestFromDatabase`, which still fires
 *    level-up events;
 *  - XP awarded inside the renderer (e.g. achievement rewards) is written
 *    to the database as it happens.
 */

import type { XPTransactionDTO } from '@shared/database'
import { LOCAL_USER_ID } from '@shared/core/rules'
import { coreApi } from '@/lib/core-api'
import type { ISODateString } from '@/types'
import type { XPTransaction } from '../types'
import { xpManager } from './xp-manager'
import { useXPStore } from '../store/xp-store'

const persisted = new Set<string>()
let started = false

function toTransaction(dto: XPTransactionDTO): XPTransaction {
  return {
    id: dto.id,
    amount: dto.amount,
    source: dto.source,
    reason: dto.reason,
    multiplier: dto.multiplier,
    createdAt: dto.createdAt as ISODateString
  }
}

function toCreateInput(t: XPTransaction) {
  return {
    id: t.id,
    userId: LOCAL_USER_ID,
    amount: t.amount,
    sourceId: t.source.id,
    sourceName: t.source.name,
    sourceBaseXP: t.source.baseXP,
    reason: t.reason,
    multiplier: t.multiplier,
    createdAt: t.createdAt
  }
}

/** Load XP from SQLite (importing legacy localStorage XP once), then start writing new XP through */
export async function startXPSync(): Promise<void> {
  if (started) return

  let rows = await coreApi.xp.all()
  if (rows.length === 0) {
    const legacy = xpManager.exportState().transactions.filter((t) => t.id !== 'hydrate' && t.amount !== 0)
    if (legacy.length > 0) {
      await coreApi.xp.importMany(legacy.map(toCreateInput))
      rows = await coreApi.xp.all()
    }
  }

  // Database returns newest first; the engine wants oldest first
  const transactions = rows.map(toTransaction).reverse()
  transactions.forEach((t) => persisted.add(t.id))
  xpManager.hydrate({ totalXP: transactions.reduce((sum, t) => sum + t.amount, 0), transactions })
  useXPStore.getState().refresh()

  // Only mark as started once loading worked, so a failed start can be retried
  started = true
  xpManager.onXPChange((event) => {
    const t = event.transaction
    if (!t || t.id === 'hydrate' || t.id === 'reset' || persisted.has(t.id) || t.amount === 0) return
    persisted.add(t.id)
    coreApi.xp.create(toCreateInput(t)).catch((error) => {
      persisted.delete(t.id)
      console.error('[XP] Could not save transaction', error)
    })
  })
}

/** Apply XP that the main process already saved (fires level-up events) */
export function ingestFromDatabase(dto: XPTransactionDTO | null | undefined): void {
  if (!dto) return
  persisted.add(dto.id)
  xpManager.ingest(toTransaction(dto))
  useXPStore.getState().refresh()
}

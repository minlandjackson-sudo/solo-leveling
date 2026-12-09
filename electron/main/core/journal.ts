/**
 * Ascendant - Journal (main process).
 *
 * Free-form entries with an optional mood (1–5). The first entry of a day
 * with real content pays a small XP bonus for reflecting.
 */

import type { JournalEntryDTO, JournalSaveInput, JournalSaveResult } from '../../../shared/core/types'
import { JOURNAL_DAILY_XP } from '../../../shared/core/rules'
import { db } from '../database/connection'
import { ValidationError } from '../database/errors'
import { mustExist, newId, nowIso, recordXP, requireText, today } from './common'

interface EntryRow {
  id: string
  day: string
  title: string
  body: string
  mood: number | null
  xp_awarded: number
  created_at: string
  updated_at: string
}

/** Minimum body length for the daily reflection bonus */
const REFLECTION_MIN_LENGTH = 40

function toEntry(row: EntryRow): JournalEntryDTO {
  return {
    id: row.id,
    day: row.day,
    title: row.title,
    body: row.body,
    mood: row.mood,
    xpAwarded: row.xp_awarded,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function getEntryRow(id: string): EntryRow {
  return mustExist(db().prepare('SELECT * FROM journal_entries WHERE id = ?').get(id) as EntryRow | undefined, 'Journal entry')
}

function parseMood(value: unknown): number | null {
  if (value === undefined || value === null) return null
  const mood = Number(value)
  if (!Number.isInteger(mood) || mood < 1 || mood > 5) throw new ValidationError('Mood must be 1–5')
  return mood
}

export const journalService = {
  list(input: { limit?: number } = {}): JournalEntryDTO[] {
    const limit = Math.min(Math.max(Number(input.limit) || 200, 1), 1000)
    const rows = db().prepare('SELECT * FROM journal_entries ORDER BY day DESC, created_at DESC LIMIT ?').all(limit) as EntryRow[]
    return rows.map(toEntry)
  },

  save(input: JournalSaveInput): JournalSaveResult {
    const run = db().transaction(() => {
      const title = typeof input?.title === 'string' ? input.title.trim().slice(0, 120) : ''
      const body = typeof input?.body === 'string' ? input.body.trim() : ''
      if (!title && !body) throw new ValidationError('Write something first')
      if (body.length > 20_000) throw new ValidationError('Entry is too long')
      const mood = parseMood(input.mood)
      const now = nowIso()

      let id = input.id
      if (id) {
        getEntryRow(requireText(id, 'id'))
        db().prepare('UPDATE journal_entries SET title = ?, body = ?, mood = ?, updated_at = ? WHERE id = ?').run(title, body, mood, now, id)
      } else {
        id = newId()
        db()
          .prepare('INSERT INTO journal_entries (id, day, title, body, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .run(id, today(), title, body, mood, now, now)
      }

      // Reflection bonus: once per day, for an entry written today with some substance
      let xpTransaction = null
      const row = getEntryRow(id)
      if (row.day === today() && row.xp_awarded === 0 && body.length >= REFLECTION_MIN_LENGTH) {
        const paidToday = db().prepare('SELECT 1 FROM journal_entries WHERE day = ? AND xp_awarded > 0').get(row.day)
        if (!paidToday) {
          xpTransaction = recordXP({ amount: JOURNAL_DAILY_XP, sourceId: 'journal', sourceName: 'Journal', reason: 'Daily reflection' })
          db().prepare('UPDATE journal_entries SET xp_awarded = ? WHERE id = ?').run(JOURNAL_DAILY_XP, id)
        }
      }
      return { entry: toEntry(getEntryRow(id)), xpTransaction }
    })
    return run()
  },

  delete(id: string): { id: string } {
    getEntryRow(requireText(id, 'id'))
    db().prepare('DELETE FROM journal_entries WHERE id = ?').run(id)
    return { id }
  }
}

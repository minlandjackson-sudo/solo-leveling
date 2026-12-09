/**
 * Ascendant - Habits (main process).
 *
 * A habit is checked in once per day with a short proof note. Streaks are
 * computed from check-ins; a failed penalty quest moves the habit's
 * `streak_floor_day`, so earlier check-ins stop counting.
 */

import type {
  HabitCheckinDTO,
  HabitCheckinResult,
  HabitCreateInput,
  HabitDTO,
  HabitWithStats
} from '../../../shared/core/types'
import { addDays, computeStreak, DEFAULT_HABIT_XP, isValidProofNote, NOTE_MIN_LENGTH } from '../../../shared/core/rules'
import { db } from '../database/connection'
import { ValidationError } from '../database/errors'
import { mustExist, newId, nowIso, optionalText, recordXP, requireText, today } from './common'

interface HabitRow {
  id: string
  title: string
  description: string | null
  xp: number
  streak_floor_day: string | null
  created_day: string
  archived_day: string | null
  created_at: string
}

interface CheckinRow {
  id: string
  habit_id: string
  day: string
  note: string
  xp_awarded: number
  created_at: string
}

const RECENT_DAYS = 14

function toHabit(row: HabitRow): HabitDTO {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    xp: row.xp,
    streakFloorDay: row.streak_floor_day,
    createdDay: row.created_day,
    archivedDay: row.archived_day,
    createdAt: row.created_at
  }
}

function toCheckin(row: CheckinRow): HabitCheckinDTO {
  return { id: row.id, habitId: row.habit_id, day: row.day, note: row.note, xpAwarded: row.xp_awarded, createdAt: row.created_at }
}

function getHabitRow(id: string): HabitRow {
  return mustExist(db().prepare('SELECT * FROM habits WHERE id = ?').get(id) as HabitRow | undefined, 'Habit')
}

function withStats(row: HabitRow, day: string): HabitWithStats {
  const days = (db().prepare('SELECT day FROM habit_checkins WHERE habit_id = ?').all(row.id) as { day: string }[]).map((r) => r.day)
  const streak = computeStreak(days, day, row.streak_floor_day)
  const withoutFloor = row.streak_floor_day ? computeStreak(days, day, null).current : streak.current
  const done = new Set(days)
  const recent = Array.from({ length: RECENT_DAYS }, (_, i) => {
    const d = addDays(day, i - (RECENT_DAYS - 1))
    return { day: d, done: done.has(d) }
  })
  return {
    habit: toHabit(row),
    currentStreak: streak.current,
    bestStreak: streak.best,
    doneToday: streak.doneToday,
    recent,
    wasReset: withoutFloor > streak.current
  }
}

export const habitService = {
  list(): HabitWithStats[] {
    const day = today()
    const rows = db().prepare('SELECT * FROM habits WHERE archived_day IS NULL ORDER BY created_at').all() as HabitRow[]
    return rows.map((row) => withStats(row, day))
  },

  create(input: HabitCreateInput): HabitDTO {
    const title = requireText(input?.title, 'Title', 80)
    const xp = input.xp === undefined ? DEFAULT_HABIT_XP : Number(input.xp)
    if (!Number.isInteger(xp) || xp < 1 || xp > 50) throw new ValidationError('Habit XP must be between 1 and 50')
    const id = newId()
    const now = nowIso()
    db()
      .prepare('INSERT INTO habits (id, title, description, xp, created_day, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, title, optionalText(input.description, 300), xp, today(), now, now)
    return toHabit(getHabitRow(id))
  },

  update(id: string, input: Partial<HabitCreateInput>): HabitDTO {
    const row = getHabitRow(id)
    const title = input.title !== undefined ? requireText(input.title, 'Title', 80) : row.title
    const description = input.description !== undefined ? optionalText(input.description, 300) : row.description
    db().prepare('UPDATE habits SET title = ?, description = ?, updated_at = ? WHERE id = ?').run(title, description, nowIso(), id)
    return toHabit(getHabitRow(id))
  },

  archive(id: string): { id: string } {
    getHabitRow(id)
    db().prepare('UPDATE habits SET archived_day = ?, updated_at = ? WHERE id = ?').run(today(), nowIso(), id)
    return { id }
  },

  delete(id: string): { id: string } {
    getHabitRow(id)
    db().prepare('DELETE FROM habits WHERE id = ?').run(id)
    return { id }
  },

  checkIn(input: { habitId: string; note: string }): HabitCheckinResult {
    const run = db().transaction(() => {
      const row = getHabitRow(requireText(input?.habitId, 'habitId'))
      if (row.archived_day) throw new ValidationError('This habit is archived')
      if (!isValidProofNote(input.note)) {
        throw new ValidationError(`Add a short note (at least ${NOTE_MIN_LENGTH} characters) about what you did`)
      }
      const day = today()
      if (db().prepare('SELECT 1 FROM habit_checkins WHERE habit_id = ? AND day = ?').get(row.id, day)) {
        throw new ValidationError('Already checked in today')
      }
      const xpTransaction = recordXP({ amount: row.xp, sourceId: 'habit', sourceName: 'Habit', reason: row.title })
      const id = newId()
      db()
        .prepare('INSERT INTO habit_checkins (id, habit_id, day, note, xp_awarded, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(id, row.id, day, input.note.trim().slice(0, 1000), xpTransaction?.amount ?? 0, nowIso())
      const checkin = toCheckin(db().prepare('SELECT * FROM habit_checkins WHERE id = ?').get(id) as CheckinRow)
      return { checkin, xpTransaction }
    })
    return run()
  }
}

/**
 * Ascendant - Focus sessions (main process).
 *
 * The timer runs in the UI, which reports how many seconds were actually
 * spent focusing (pauses excluded). The main process refuses claims longer
 * than the real time since the session started, so a session cannot be
 * finished early. A finished session tied to a timer-proof quest completes
 * that quest; a free session pays a little XP per minute.
 */

import type { FocusFinishResult, FocusSessionDTO, FocusStartInput, FocusSummary } from '../../../shared/core/types'
import { FOCUS_MAX_MINUTES, FOCUS_MIN_MINUTES, focusSessionXP, isFocusComplete } from '../../../shared/core/rules'
import { db } from '../database/connection'
import { ValidationError } from '../database/errors'
import { mustExist, newId, nowIso, optionalText, recordXP, requireText, today } from './common'
import { getQuestRow, questService } from './quests'

interface SessionRow {
  id: string
  quest_id: string | null
  label: string
  planned_minutes: number
  active_seconds: number
  status: FocusSessionDTO['status']
  xp_awarded: number
  day: string
  started_at: string
  ended_at: string | null
}

/** Clock tolerance between the UI timer and the main process */
const CLOCK_GRACE_SECONDS = 5

function toSession(row: SessionRow): FocusSessionDTO {
  return {
    id: row.id,
    questId: row.quest_id,
    label: row.label,
    plannedMinutes: row.planned_minutes,
    activeSeconds: row.active_seconds,
    status: row.status,
    xpAwarded: row.xp_awarded,
    day: row.day,
    startedAt: row.started_at,
    endedAt: row.ended_at
  }
}

function getSessionRow(id: string): SessionRow {
  return mustExist(db().prepare('SELECT * FROM focus_sessions WHERE id = ?').get(id) as SessionRow | undefined, 'Focus session')
}

function checkedSeconds(row: SessionRow, claimed: unknown): number {
  const seconds = Math.floor(Number(claimed))
  if (!Number.isFinite(seconds) || seconds < 0) throw new ValidationError('Invalid focus time')
  const wallClock = (Date.now() - new Date(row.started_at).getTime()) / 1000
  if (seconds > wallClock + CLOCK_GRACE_SECONDS) throw new ValidationError('Focus time is longer than the session has been running')
  return seconds
}

export const focusService = {
  start(input: FocusStartInput): FocusSessionDTO {
    const planned = Number(input?.plannedMinutes)
    if (!Number.isInteger(planned) || planned < FOCUS_MIN_MINUTES || planned > FOCUS_MAX_MINUTES) {
      throw new ValidationError(`Focus length must be ${FOCUS_MIN_MINUTES}–${FOCUS_MAX_MINUTES} minutes`)
    }
    let questId: string | null = null
    let label = optionalText(input.label, 120) ?? 'Focus session'
    if (input.questId) {
      const quest = getQuestRow(input.questId)
      if (quest.proof !== 'timer' || quest.status !== 'active') throw new ValidationError('That quest does not take a focus session')
      if ((quest.focus_minutes ?? 0) > planned) {
        throw new ValidationError(`This quest needs at least ${quest.focus_minutes} minutes`)
      }
      questId = quest.id
      label = quest.title
    }

    // Only one session runs at a time: close any left over from a crash
    db().prepare("UPDATE focus_sessions SET status = 'abandoned', ended_at = ? WHERE status = 'running'").run(nowIso())

    const id = newId()
    db()
      .prepare(
        `INSERT INTO focus_sessions (id, quest_id, label, planned_minutes, status, day, started_at)
         VALUES (?, ?, ?, ?, 'running', ?, ?)`
      )
      .run(id, questId, label, planned, today(), nowIso())
    return toSession(getSessionRow(id))
  },

  finish(input: { id: string; activeSeconds: number }): FocusFinishResult {
    const run = db().transaction(() => {
      const row = getSessionRow(requireText(input?.id, 'id'))
      if (row.status !== 'running') throw new ValidationError('This session has already ended')
      const seconds = checkedSeconds(row, input.activeSeconds)
      if (!isFocusComplete(seconds, row.planned_minutes)) {
        throw new ValidationError('The session is not finished yet')
      }

      // Free sessions pay per minute; quest sessions pay through the quest
      const freeXP = row.quest_id ? null : recordXP({
        amount: focusSessionXP(seconds),
        sourceId: 'focus',
        sourceName: 'Focus session',
        reason: `${Math.floor(seconds / 60)} min · ${row.label}`
      })

      db()
        .prepare("UPDATE focus_sessions SET status = 'completed', active_seconds = ?, xp_awarded = ?, ended_at = ? WHERE id = ?")
        .run(seconds, freeXP?.amount ?? 0, nowIso(), row.id)

      let questCompletion = null
      let xpTransaction = freeXP
      if (row.quest_id) {
        const quest = getQuestRow(row.quest_id)
        if (quest.status === 'active') {
          const result = questService.complete({ questId: quest.id, focusSessionId: row.id })
          questCompletion = result.completion
          xpTransaction = result.xpTransaction
          db().prepare('UPDATE focus_sessions SET xp_awarded = ? WHERE id = ?').run(xpTransaction?.amount ?? 0, row.id)
        }
      }
      return { session: toSession(getSessionRow(row.id)), questCompletion, xpTransaction }
    })
    return run()
  },

  abandon(input: { id: string; activeSeconds: number }): FocusSessionDTO {
    const row = getSessionRow(requireText(input?.id, 'id'))
    if (row.status !== 'running') return toSession(row)
    const seconds = checkedSeconds(row, input.activeSeconds)
    db()
      .prepare("UPDATE focus_sessions SET status = 'abandoned', active_seconds = ?, ended_at = ? WHERE id = ?")
      .run(seconds, nowIso(), row.id)
    return toSession(getSessionRow(row.id))
  },

  get(id: string): FocusSessionDTO | null {
    const row = db().prepare('SELECT * FROM focus_sessions WHERE id = ?').get(id) as SessionRow | undefined
    return row ? toSession(row) : null
  },

  summary(): FocusSummary {
    const day = today()
    const rows = db()
      .prepare("SELECT * FROM focus_sessions WHERE day = ? AND status != 'running' ORDER BY started_at DESC")
      .all(day) as SessionRow[]
    return {
      day,
      sessions: rows.map(toSession),
      minutesToday: Math.floor(rows.reduce((sum, r) => sum + r.active_seconds, 0) / 60),
      completedToday: rows.filter((r) => r.status === 'completed').length
    }
  }
}

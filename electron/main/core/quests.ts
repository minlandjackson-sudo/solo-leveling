/**
 * Ascendant - Quests (main process).
 *
 * One-off and daily quests, plus generated penalty quests. Completing a
 * quest needs proof: a note of at least NOTE_MIN_LENGTH characters, or for
 * timer-proof quests a finished focus session of the required length.
 */

import type {
  QuestBoard,
  QuestCompleteResult,
  QuestCompletionDTO,
  QuestCreateInput,
  QuestDTO,
  QuestUpdateInput,
  QuestWithCompletion
} from '../../../shared/core/types'
import {
  addDays,
  FOCUS_MAX_MINUTES,
  FOCUS_MIN_MINUTES,
  isFocusComplete,
  isValidDayKey,
  isValidProofNote,
  NOTE_MIN_LENGTH,
  XP_BY_DIFFICULTY,
  type QuestDifficulty
} from '../../../shared/core/rules'
import { db } from '../database/connection'
import { ValidationError } from '../database/errors'
import { mustExist, newId, nowIso, oneOf, optionalText, recordXP, requireText, today } from './common'

interface QuestRow {
  id: string
  title: string
  description: string | null
  kind: QuestDTO['kind']
  cadence: QuestDTO['cadence']
  difficulty: QuestDifficulty
  proof: QuestDTO['proof']
  focus_minutes: number | null
  xp: number
  status: QuestDTO['status']
  due_day: string | null
  created_day: string
  archived_day: string | null
  created_at: string
  updated_at: string
}

interface CompletionRow {
  id: string
  quest_id: string
  day: string
  note: string | null
  focus_session_id: string | null
  xp_awarded: number
  completed_at: string
}

export function toQuest(row: QuestRow): QuestDTO {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    kind: row.kind,
    cadence: row.cadence,
    difficulty: row.difficulty,
    proof: row.proof,
    focusMinutes: row.focus_minutes,
    xp: row.xp,
    status: row.status,
    dueDay: row.due_day,
    createdDay: row.created_day,
    archivedDay: row.archived_day,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function toCompletion(row: CompletionRow): QuestCompletionDTO {
  return {
    id: row.id,
    questId: row.quest_id,
    day: row.day,
    note: row.note,
    focusSessionId: row.focus_session_id,
    xpAwarded: row.xp_awarded,
    completedAt: row.completed_at
  }
}

const DIFFICULTIES = ['easy', 'normal', 'hard', 'epic'] as const

export function getQuestRow(id: string): QuestRow {
  return mustExist(db().prepare('SELECT * FROM quests WHERE id = ?').get(id) as QuestRow | undefined, 'Quest')
}

function completionFor(questId: string, day: string | null): QuestCompletionDTO | null {
  const row = (
    day
      ? db().prepare('SELECT * FROM quest_completions WHERE quest_id = ? AND day = ?').get(questId, day)
      : db().prepare('SELECT * FROM quest_completions WHERE quest_id = ? ORDER BY completed_at DESC LIMIT 1').get(questId)
  ) as CompletionRow | undefined
  return row ? toCompletion(row) : null
}

export const questService = {
  create(input: QuestCreateInput): QuestDTO {
    const title = requireText(input?.title, 'Title', 120)
    const cadence = oneOf(input.cadence, ['once', 'daily'] as const, 'Cadence')
    const difficulty = oneOf(input.difficulty, DIFFICULTIES, 'Difficulty')
    const proof = oneOf(input.proof, ['note', 'timer'] as const, 'Proof')
    let focusMinutes: number | null = null
    if (proof === 'timer') {
      focusMinutes = Number(input.focusMinutes)
      if (!Number.isInteger(focusMinutes) || focusMinutes < FOCUS_MIN_MINUTES || focusMinutes > FOCUS_MAX_MINUTES) {
        throw new ValidationError(`Focus length must be ${FOCUS_MIN_MINUTES}–${FOCUS_MAX_MINUTES} minutes`)
      }
    }
    const dueDay = cadence === 'once' && input.dueDay ? input.dueDay : null
    if (dueDay !== null && !isValidDayKey(dueDay)) throw new ValidationError('Invalid due date')

    const id = newId()
    const now = nowIso()
    db()
      .prepare(
        `INSERT INTO quests (id, title, description, kind, cadence, difficulty, proof, focus_minutes, xp,
                             status, due_day, created_day, created_at, updated_at)
         VALUES (?, ?, ?, 'normal', ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`
      )
      .run(id, title, optionalText(input.description, 500), cadence, difficulty, proof, focusMinutes,
        XP_BY_DIFFICULTY[difficulty], dueDay, today(), now, now)
    return toQuest(getQuestRow(id))
  },

  update(id: string, input: QuestUpdateInput): QuestDTO {
    const row = getQuestRow(id)
    if (row.kind === 'penalty') throw new ValidationError('Penalty quests cannot be edited')
    const title = input.title !== undefined ? requireText(input.title, 'Title', 120) : row.title
    const description = input.description !== undefined ? optionalText(input.description, 500) : row.description
    const difficulty = input.difficulty !== undefined ? oneOf(input.difficulty, DIFFICULTIES, 'Difficulty') : row.difficulty
    let dueDay = row.due_day
    if (input.dueDay !== undefined) {
      if (input.dueDay !== null && !isValidDayKey(input.dueDay)) throw new ValidationError('Invalid due date')
      dueDay = row.cadence === 'once' ? input.dueDay : null
    }
    db()
      .prepare('UPDATE quests SET title = ?, description = ?, difficulty = ?, xp = ?, due_day = ?, updated_at = ? WHERE id = ?')
      .run(title, description, difficulty, XP_BY_DIFFICULTY[difficulty], dueDay, nowIso(), id)
    return toQuest(getQuestRow(id))
  },

  /** Archived dailies stop counting from tomorrow; nothing is deleted */
  archive(id: string): QuestDTO {
    const row = getQuestRow(id)
    if (row.kind === 'penalty') throw new ValidationError('Penalty quests cannot be archived')
    db().prepare("UPDATE quests SET status = 'archived', archived_day = ?, updated_at = ? WHERE id = ?").run(addDays(today(), 1), nowIso(), id)
    return toQuest(getQuestRow(id))
  },

  delete(id: string): { id: string } {
    const row = getQuestRow(id)
    if (row.kind === 'penalty') throw new ValidationError('Penalty quests cannot be deleted')
    db().prepare('DELETE FROM quests WHERE id = ?').run(id)
    return { id }
  },

  board(): QuestBoard {
    const day = today()
    const withCompletion = (row: QuestRow, forDay: string | null): QuestWithCompletion => ({
      quest: toQuest(row),
      completion: completionFor(row.id, forDay)
    })

    const penalties = (db()
      .prepare("SELECT * FROM quests WHERE kind = 'penalty' AND (status = 'active' OR (status = 'completed' AND due_day = ?)) ORDER BY due_day")
      .all(day) as QuestRow[]).map((r) => withCompletion(r, null))

    const dailies = (db()
      .prepare("SELECT * FROM quests WHERE kind = 'normal' AND cadence = 'daily' AND status = 'active' ORDER BY created_at")
      .all() as QuestRow[]).map((r) => withCompletion(r, day))

    const quests = (db()
      .prepare(
        `SELECT q.* FROM quests q
         WHERE q.kind = 'normal' AND q.cadence = 'once'
           AND (q.status = 'active'
                OR (q.status = 'completed' AND EXISTS (SELECT 1 FROM quest_completions c WHERE c.quest_id = q.id AND c.day = ?)))
         ORDER BY q.status = 'completed', COALESCE(q.due_day, '9999-12-31'), q.created_at`
      )
      .all(day) as QuestRow[]).map((r) => withCompletion(r, null))

    const failed = db()
      .prepare("SELECT * FROM quests WHERE kind = 'penalty' AND status = 'failed' AND due_day >= ? ORDER BY due_day DESC LIMIT 1")
      .get(addDays(day, -1)) as QuestRow | undefined

    return { day, penalties, dailies, quests, recentlyFailedPenalty: failed ? toQuest(failed) : null }
  },

  /**
   * Completes a quest for today. Note-proof quests need `note`; timer-proof
   * quests need the id of a finished focus session for this quest.
   */
  complete(input: { questId: string; note?: string | null; focusSessionId?: string | null }): QuestCompleteResult {
    const run = db().transaction(() => {
      const row = getQuestRow(requireText(input?.questId, 'questId'))
      const day = today()
      if (row.status !== 'active') throw new ValidationError('This quest is not active')
      if (row.cadence === 'daily' && completionFor(row.id, day)) throw new ValidationError('Already completed today')
      if (row.kind === 'penalty' && row.due_day !== day) throw new ValidationError('This penalty is no longer open')

      let note: string | null = null
      let focusSessionId: string | null = null
      if (row.proof === 'timer') {
        focusSessionId = requireText(input.focusSessionId, 'A finished focus session')
        const session = db()
          .prepare('SELECT quest_id, status, active_seconds FROM focus_sessions WHERE id = ?')
          .get(focusSessionId) as { quest_id: string | null; status: string; active_seconds: number } | undefined
        if (!session || session.quest_id !== row.id || session.status !== 'completed' ||
            !isFocusComplete(session.active_seconds, row.focus_minutes ?? 0)) {
          throw new ValidationError(`Finish a ${row.focus_minutes}-minute focus session for this quest to complete it`)
        }
        const used = db().prepare('SELECT 1 FROM quest_completions WHERE focus_session_id = ?').get(focusSessionId)
        if (used) throw new ValidationError('That focus session was already used')
      } else {
        if (!isValidProofNote(input.note)) {
          throw new ValidationError(`Add a short note (at least ${NOTE_MIN_LENGTH} characters) about what you did`)
        }
        note = (input.note as string).trim().slice(0, 1000)
      }

      const xpTransaction = recordXP({
        amount: row.xp,
        sourceId: row.kind === 'penalty' ? 'penalty' : 'quest',
        sourceName: row.kind === 'penalty' ? 'Penalty quest' : row.cadence === 'daily' ? 'Daily quest' : 'Quest',
        reason: row.title
      })

      const id = newId()
      db()
        .prepare(
          `INSERT INTO quest_completions (id, quest_id, day, note, focus_session_id, xp_awarded, completed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(id, row.id, day, note, focusSessionId, xpTransaction?.amount ?? 0, nowIso())
      if (row.cadence === 'once') {
        db().prepare("UPDATE quests SET status = 'completed', updated_at = ? WHERE id = ?").run(nowIso(), row.id)
      }
      const completion = toCompletion(db().prepare('SELECT * FROM quest_completions WHERE id = ?').get(id) as CompletionRow)
      return { completion, xpTransaction }
    })
    return run()
  }
}

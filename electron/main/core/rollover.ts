/**
 * Ascendant - Daily rollover (main process).
 *
 * Runs at startup and whenever the day changes. Reads what the pure
 * `planRollover` rule needs, then applies its plan in one transaction:
 * create penalty quests for missed dailies, fail penalties whose day passed,
 * and move every habit's streak floor when a penalty was failed.
 */

import type { RolloverResult } from '../../../shared/core/types'
import { describePenalty, planRollover, type RolloverDaily, type RolloverPenalty } from '../../../shared/core/rules'
import { db } from '../database/connection'
import { getMeta, newId, nowIso, setMeta, today } from './common'

const LAST_PROCESSED_KEY = 'rollover.last_processed_day'

export function runRollover(): RolloverResult {
  const run = db().transaction((): RolloverResult => {
    const day = today()

    const dailies = (db()
      .prepare("SELECT id, title, created_day, archived_day FROM quests WHERE kind = 'normal' AND cadence = 'daily'")
      .all() as { id: string; title: string; created_day: string; archived_day: string | null }[])
      .map((r): RolloverDaily => ({ id: r.id, title: r.title, createdDay: r.created_day, archivedDay: r.archived_day }))

    const completions = new Set(
      (db()
        .prepare("SELECT c.quest_id, c.day FROM quest_completions c JOIN quests q ON q.id = c.quest_id WHERE q.cadence = 'daily'")
        .all() as { quest_id: string; day: string }[]).map((r) => `${r.quest_id}|${r.day}`)
    )

    const penalties = (db()
      .prepare("SELECT id, due_day, status FROM quests WHERE kind = 'penalty' AND status = 'active'")
      .all() as { id: string; due_day: string; status: RolloverPenalty['status'] }[])
      .map((r): RolloverPenalty => ({ id: r.id, dueDay: r.due_day, status: r.status }))

    const plan = planRollover({ lastProcessedDay: getMeta(LAST_PROCESSED_KEY), today: day, dailies, completions, penalties })
    const now = nowIso()

    for (const failed of plan.penaltiesToFail) {
      db().prepare("UPDATE quests SET status = 'failed', updated_at = ? WHERE id = ?").run(now, failed.id)
    }

    const insert = db().prepare(
      `INSERT INTO quests (id, title, description, kind, cadence, difficulty, proof, xp, status, due_day, created_day, created_at, updated_at)
       VALUES (?, ?, ?, 'penalty', 'once', 'normal', 'note', 0, ?, ?, ?, ?, ?)`
    )
    for (const penalty of plan.penaltiesToCreate) {
      const { title, description } = describePenalty(penalty)
      insert.run(newId(), title, description, penalty.status, penalty.dueDay, penalty.missedDay, now, now)
    }

    if (plan.streakFloorDay) {
      db()
        .prepare('UPDATE habits SET streak_floor_day = ?, updated_at = ? WHERE streak_floor_day IS NULL OR streak_floor_day < ?')
        .run(plan.streakFloorDay, now, plan.streakFloorDay)
    }

    setMeta(LAST_PROCESSED_KEY, plan.lastProcessedDay)

    const failedCreated = plan.penaltiesToCreate.filter((p) => p.status === 'failed').length
    return {
      today: day,
      processedDays: plan.processedDays,
      penaltiesCreated: plan.penaltiesToCreate.length - failedCreated,
      penaltiesFailed: plan.penaltiesToFail.length + failedCreated,
      streaksReset: plan.streakFloorDay !== null
    }
  })
  return run()
}

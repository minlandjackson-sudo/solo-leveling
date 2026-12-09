/**
 * Ascendant - Core game rules.
 *
 * Pure functions with no I/O: XP values, proof requirements, day keys,
 * habit streaks and the nightly "rollover" that turns missed dailies into
 * penalty quests. The main process applies the results to SQLite; the
 * unit tests in tests/rules.test.ts exercise them directly.
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

export type QuestDifficulty = 'easy' | 'normal' | 'hard' | 'epic'

export const XP_BY_DIFFICULTY: Record<QuestDifficulty, number> = {
  easy: 10,
  normal: 25,
  hard: 50,
  epic: 100
}

/** A proof note must say at least this much ("Read 20 pages" is enough) */
export const NOTE_MIN_LENGTH = 10

/** XP for a habit check-in unless the habit says otherwise */
export const DEFAULT_HABIT_XP = 10

/** XP for the first journal entry of a day */
export const JOURNAL_DAILY_XP = 10

/** Free focus sessions (not tied to a quest) pay per full minute, up to a cap */
export const FOCUS_XP_PER_MINUTE = 1
export const FOCUS_XP_CAP = 120

/** Allowed focus lengths */
export const FOCUS_MIN_MINUTES = 5
export const FOCUS_MAX_MINUTES = 180

/** How many missed days the rollover will catch up on at most */
export const MAX_ROLLOVER_DAYS = 14

/** The single local player (accounts are out of scope) */
export const LOCAL_USER_ID = 'local'

// -----------------------------------------------------------------------------
// Days
// -----------------------------------------------------------------------------

/** A calendar day in local time, formatted YYYY-MM-DD */
export type DayKey = string

const pad = (n: number) => String(n).padStart(2, '0')

export function toDayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Noon avoids daylight-saving edge cases when stepping across days */
function fromDayKey(day: DayKey): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function addDays(day: DayKey, amount: number): DayKey {
  const date = fromDayKey(day)
  date.setDate(date.getDate() + amount)
  return toDayKey(date)
}

/** Whole days from `a` to `b` (positive when b is later) */
export function daysBetween(a: DayKey, b: DayKey): number {
  return Math.round((fromDayKey(b).getTime() - fromDayKey(a).getTime()) / 86_400_000)
}

export function isValidDayKey(value: unknown): value is DayKey {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && toDayKey(fromDayKey(value)) === value
}

// -----------------------------------------------------------------------------
// Proof
// -----------------------------------------------------------------------------

export function isValidProofNote(note: unknown): note is string {
  return typeof note === 'string' && note.trim().length >= NOTE_MIN_LENGTH
}

/** XP for a free focus session of the given active length */
export function focusSessionXP(activeSeconds: number): number {
  return Math.min(FOCUS_XP_CAP, Math.floor(Math.max(0, activeSeconds) / 60) * FOCUS_XP_PER_MINUTE)
}

/** A session counts as finished when the planned time was actually spent (2s grace) */
export function isFocusComplete(activeSeconds: number, plannedMinutes: number): boolean {
  return activeSeconds >= plannedMinutes * 60 - 2
}

// -----------------------------------------------------------------------------
// Streaks
// -----------------------------------------------------------------------------

export interface StreakResult {
  /** Consecutive days up to today (or yesterday, if today is not done yet) */
  current: number
  /** Longest run ever, ignoring resets */
  best: number
  doneToday: boolean
}

/**
 * @param days      days with a check-in (any order, duplicates ignored)
 * @param today     the current day
 * @param floorDay  check-ins on or before this day no longer count toward the
 *                  current streak (set when a penalty quest is failed)
 */
export function computeStreak(days: DayKey[], today: DayKey, floorDay: DayKey | null = null): StreakResult {
  const set = new Set(days)
  const doneToday = set.has(today)

  let current = 0
  let cursor = doneToday ? today : addDays(today, -1)
  while (set.has(cursor) && (floorDay === null || cursor > floorDay)) {
    current += 1
    cursor = addDays(cursor, -1)
  }

  const sorted = [...set].sort()
  let best = 0
  let run = 0
  let previous: DayKey | null = null
  for (const day of sorted) {
    run = previous !== null && daysBetween(previous, day) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    previous = day
  }

  return { current, best: Math.max(best, current), doneToday }
}

// -----------------------------------------------------------------------------
// Rollover: missed dailies → penalty quests; failed penalties → streak reset
// -----------------------------------------------------------------------------

export interface RolloverDaily {
  id: string
  title: string
  createdDay: DayKey
  archivedDay: DayKey | null
}

export interface RolloverPenalty {
  id: string
  dueDay: DayKey
  status: 'active' | 'completed' | 'failed' | 'archived'
}

export interface RolloverInput {
  /** Last day already processed; null on the very first run */
  lastProcessedDay: DayKey | null
  today: DayKey
  dailies: RolloverDaily[]
  /** Keys of `${questId}|${day}` for every daily completion */
  completions: Set<string>
  penalties: RolloverPenalty[]
}

export interface PenaltyToCreate {
  /** The day the dailies were missed */
  missedDay: DayKey
  /** The day the penalty must be done */
  dueDay: DayKey
  missed: { id: string; title: string }[]
  /** 'failed' when its due day also passed during this catch-up run */
  status: 'active' | 'failed'
}

export interface RolloverPlan {
  /** Days examined, oldest first */
  processedDays: DayKey[]
  penaltiesToCreate: PenaltyToCreate[]
  /** Active penalties whose day passed without completion */
  penaltiesToFail: { id: string; dueDay: DayKey }[]
  /** If any penalty failed: streaks only count check-ins after this day */
  streakFloorDay: DayKey | null
  /** Store this as the new lastProcessedDay */
  lastProcessedDay: DayKey
}

/**
 * Works out what happened on every finished day since the last run.
 * Pure: the caller applies the plan in one database transaction.
 */
export function planRollover(input: RolloverInput): RolloverPlan {
  const yesterday = addDays(input.today, -1)
  const plan: RolloverPlan = {
    processedDays: [],
    penaltiesToCreate: [],
    penaltiesToFail: [],
    streakFloorDay: null,
    lastProcessedDay: yesterday
  }

  // First run: start counting from today, never punish the past
  if (input.lastProcessedDay === null || input.lastProcessedDay >= yesterday) {
    plan.lastProcessedDay = input.lastProcessedDay !== null && input.lastProcessedDay > yesterday ? input.lastProcessedDay : yesterday
    return plan
  }

  let start = addDays(input.lastProcessedDay, 1)
  const earliest = addDays(yesterday, -(MAX_ROLLOVER_DAYS - 1))
  if (start < earliest) start = earliest

  // Penalties created during this run can also expire during it
  const penalties = input.penalties.map((p) => ({ ...p }))

  for (let day = start; day <= yesterday; day = addDays(day, 1)) {
    plan.processedDays.push(day)

    for (const penalty of penalties) {
      if (penalty.status === 'active' && penalty.dueDay === day) {
        penalty.status = 'failed'
        if (penalty.id.startsWith('planned:')) {
          const created = plan.penaltiesToCreate.find((p) => p.dueDay === day)
          if (created) created.status = 'failed'
        } else {
          plan.penaltiesToFail.push({ id: penalty.id, dueDay: day })
        }
        plan.streakFloorDay = plan.streakFloorDay === null || day > plan.streakFloorDay ? day : plan.streakFloorDay
      }
    }

    const missed = input.dailies
      .filter((d) => d.createdDay <= day && (d.archivedDay === null || d.archivedDay > day))
      .filter((d) => !input.completions.has(`${d.id}|${day}`))
      .map((d) => ({ id: d.id, title: d.title }))

    if (missed.length > 0) {
      const dueDay = addDays(day, 1)
      plan.penaltiesToCreate.push({ missedDay: day, dueDay, missed, status: 'active' })
      penalties.push({ id: `planned:${day}`, dueDay, status: 'active' })
    }
  }

  return plan
}

/** Title and description for a generated penalty quest */
export function describePenalty(p: PenaltyToCreate): { title: string; description: string } {
  const names = p.missed.map((m) => m.title)
  const title =
    names.length === 1 ? `Penalty: make up for "${names[0]}"` : `Penalty: make up for ${names.length} missed dailies`
  const description =
    `Missed on ${p.missedDay}: ${names.join(', ')}. ` +
    'Finish this today with a short note on how you made up for it. If the day ends first, your habit streaks reset.'
  return { title, description }
}

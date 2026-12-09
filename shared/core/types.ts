/**
 * Ascendant - Core loop data shapes shared by the main process and the UI.
 */

import type { XPTransactionDTO } from '../database'
import type { DayKey, QuestDifficulty } from './rules'

export type QuestKind = 'normal' | 'penalty'
export type QuestCadence = 'once' | 'daily'
export type QuestProof = 'note' | 'timer'
export type QuestStatus = 'active' | 'completed' | 'failed' | 'archived'

export interface QuestDTO {
  id: string
  title: string
  description: string | null
  kind: QuestKind
  cadence: QuestCadence
  difficulty: QuestDifficulty
  proof: QuestProof
  /** Required session length for timer-proof quests */
  focusMinutes: number | null
  xp: number
  status: QuestStatus
  dueDay: DayKey | null
  createdDay: DayKey
  archivedDay: DayKey | null
  createdAt: string
  updatedAt: string
}

export interface QuestCompletionDTO {
  id: string
  questId: string
  day: DayKey
  note: string | null
  focusSessionId: string | null
  xpAwarded: number
  completedAt: string
}

export interface QuestCreateInput {
  title: string
  description?: string | null
  cadence: QuestCadence
  difficulty: QuestDifficulty
  proof: QuestProof
  focusMinutes?: number | null
  dueDay?: DayKey | null
}

export type QuestUpdateInput = Partial<Pick<QuestCreateInput, 'title' | 'description' | 'difficulty' | 'dueDay'>>

export interface QuestWithCompletion {
  quest: QuestDTO
  /** Today's completion (dailies) or the completion (one-offs), if any */
  completion: QuestCompletionDTO | null
}

/** Everything the Quests page needs for today */
export interface QuestBoard {
  day: DayKey
  penalties: QuestWithCompletion[]
  dailies: QuestWithCompletion[]
  quests: QuestWithCompletion[]
  /** The most recent penalty that was failed in the last day, for a heads-up */
  recentlyFailedPenalty: QuestDTO | null
}

/** Result of any action that may award XP */
export interface XPResultDTO {
  xpTransaction: XPTransactionDTO | null
}

export interface QuestCompleteResult extends XPResultDTO {
  completion: QuestCompletionDTO
}

// -----------------------------------------------------------------------------
// Habits
// -----------------------------------------------------------------------------

export interface HabitDTO {
  id: string
  title: string
  description: string | null
  xp: number
  streakFloorDay: DayKey | null
  createdDay: DayKey
  archivedDay: DayKey | null
  createdAt: string
}

export interface HabitCheckinDTO {
  id: string
  habitId: string
  day: DayKey
  note: string
  xpAwarded: number
  createdAt: string
}

export interface HabitWithStats {
  habit: HabitDTO
  currentStreak: number
  bestStreak: number
  doneToday: boolean
  /** Last 14 days, oldest first */
  recent: { day: DayKey; done: boolean }[]
  /** Whether the current streak was cut short by a failed penalty */
  wasReset: boolean
}

export interface HabitCreateInput {
  title: string
  description?: string | null
  xp?: number
}

export interface HabitCheckinResult extends XPResultDTO {
  checkin: HabitCheckinDTO
}

// -----------------------------------------------------------------------------
// Focus
// -----------------------------------------------------------------------------

export type FocusStatus = 'running' | 'completed' | 'abandoned'

export interface FocusSessionDTO {
  id: string
  questId: string | null
  label: string
  plannedMinutes: number
  activeSeconds: number
  status: FocusStatus
  xpAwarded: number
  day: DayKey
  startedAt: string
  endedAt: string | null
}

export interface FocusStartInput {
  questId?: string | null
  label?: string
  plannedMinutes: number
}

export interface FocusFinishResult extends XPResultDTO {
  session: FocusSessionDTO
  /** Set when the session completed a timer-proof quest */
  questCompletion: QuestCompletionDTO | null
}

export interface FocusSummary {
  day: DayKey
  sessions: FocusSessionDTO[]
  /** Minutes from completed and abandoned sessions today */
  minutesToday: number
  completedToday: number
}

// -----------------------------------------------------------------------------
// Journal
// -----------------------------------------------------------------------------

export interface JournalEntryDTO {
  id: string
  day: DayKey
  title: string
  body: string
  mood: number | null
  xpAwarded: number
  createdAt: string
  updatedAt: string
}

export interface JournalSaveInput {
  id?: string
  title: string
  body: string
  mood?: number | null
}

export interface JournalSaveResult extends XPResultDTO {
  entry: JournalEntryDTO
}

// -----------------------------------------------------------------------------
// Rollover
// -----------------------------------------------------------------------------

export interface RolloverResult {
  today: DayKey
  processedDays: DayKey[]
  penaltiesCreated: number
  penaltiesFailed: number
  streaksReset: boolean
}

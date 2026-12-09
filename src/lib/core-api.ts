/**
 * Ascendant - Typed client for the core-loop database operations.
 * Every call goes through the whitelisted `database:query` IPC channel.
 */

import type { XPTransactionCreateInput, XPTransactionDTO } from '@shared/database'
import type {
  FocusFinishResult,
  FocusSessionDTO,
  FocusStartInput,
  FocusSummary,
  HabitCheckinResult,
  HabitCreateInput,
  HabitDTO,
  HabitWithStats,
  JournalEntryDTO,
  JournalSaveInput,
  JournalSaveResult,
  QuestBoard,
  QuestCompleteResult,
  QuestCreateInput,
  QuestDTO,
  QuestUpdateInput,
  RolloverResult
} from '@shared/core/types'

function query<T>(operation: string, args?: unknown): Promise<T> {
  if (!window.ascendant) return Promise.reject(new Error('Ascendant API is not available'))
  return window.ascendant.database.query<T>(operation, args)
}

/** Electron wraps errors from the main process; keep only the human message */
export function errorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error)
  return raw.replace(/^Error invoking remote method '[^']+': /, '').replace(/^\w*Error: /, '')
}

export const coreApi = {
  rollover: () => query<RolloverResult>('core.rollover'),

  quests: {
    board: () => query<QuestBoard>('quest.board'),
    create: (input: QuestCreateInput) => query<QuestDTO>('quest.create', { input }),
    update: (id: string, input: QuestUpdateInput) => query<QuestDTO>('quest.update', { id, input }),
    archive: (id: string) => query<QuestDTO>('quest.archive', { id }),
    remove: (id: string) => query<{ id: string }>('quest.delete', { id }),
    complete: (questId: string, note: string) => query<QuestCompleteResult>('quest.complete', { input: { questId, note } })
  },

  habits: {
    list: () => query<HabitWithStats[]>('habit.list'),
    create: (input: HabitCreateInput) => query<HabitDTO>('habit.create', { input }),
    update: (id: string, input: Partial<HabitCreateInput>) => query<HabitDTO>('habit.update', { id, input }),
    archive: (id: string) => query<{ id: string }>('habit.archive', { id }),
    remove: (id: string) => query<{ id: string }>('habit.delete', { id }),
    checkIn: (habitId: string, note: string) => query<HabitCheckinResult>('habit.checkIn', { input: { habitId, note } })
  },

  focus: {
    start: (input: FocusStartInput) => query<FocusSessionDTO>('focus.start', { input }),
    finish: (id: string, activeSeconds: number) => query<FocusFinishResult>('focus.finish', { input: { id, activeSeconds } }),
    abandon: (id: string, activeSeconds: number) => query<FocusSessionDTO>('focus.abandon', { input: { id, activeSeconds } }),
    summary: () => query<FocusSummary>('focus.summary'),
    get: (id: string) => query<FocusSessionDTO | null>('focus.get', { id })
  },

  journal: {
    list: (limit?: number) => query<JournalEntryDTO[]>('journal.list', { limit }),
    save: (input: JournalSaveInput) => query<JournalSaveResult>('journal.save', { input }),
    remove: (id: string) => query<{ id: string }>('journal.delete', { id })
  },

  xp: {
    all: () => query<XPTransactionDTO[]>('xp.all'),
    create: (input: XPTransactionCreateInput) => query<XPTransactionDTO>('xp.create', { input }),
    importMany: (input: XPTransactionCreateInput[]) => query<number>('xp.importMany', { input })
  }
}

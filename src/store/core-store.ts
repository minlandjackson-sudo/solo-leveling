/**
 * Ascendant - Core loop store (quests, habits, focus summary).
 *
 * Holds what the pages and dashboard widgets show for today and wraps every
 * action: call the database, apply any XP it recorded, refresh.
 * Data lives in SQLite; nothing here is persisted to localStorage.
 */

import { create } from 'zustand'
import type {
  FocusSummary,
  HabitCreateInput,
  HabitWithStats,
  QuestBoard,
  QuestCreateInput,
  QuestUpdateInput,
  RolloverResult
} from '@shared/core/types'
import type { XPTransactionDTO } from '@shared/database'
import { coreApi, errorMessage } from '@/lib/core-api'
import { ingestFromDatabase, startXPSync } from '@/modules/player/services/xp-sync'
import { toast } from '@/components/toast'

interface CoreState {
  ready: boolean
  /** Set when the database could not be reached; cleared by a successful retry */
  error: string | null
  board: QuestBoard | null
  habits: HabitWithStats[]
  focus: FocusSummary | null
}

interface CoreActions {
  /** Load XP, run the daily rollover, load everything. Safe to call more than once. */
  bootstrap: () => Promise<void>
  /** Try the startup sequence again after a failure */
  retry: () => Promise<void>
  /** Re-run the rollover (e.g. after midnight) and reload */
  newDay: () => Promise<void>
  refreshBoard: () => Promise<void>
  refreshHabits: () => Promise<void>
  refreshFocus: () => Promise<void>
  refreshAll: () => Promise<void>

  createQuest: (input: QuestCreateInput) => Promise<void>
  updateQuest: (id: string, input: QuestUpdateInput) => Promise<void>
  archiveQuest: (id: string) => Promise<void>
  deleteQuest: (id: string) => Promise<void>
  completeQuest: (id: string, note: string) => Promise<void>

  createHabit: (input: HabitCreateInput) => Promise<void>
  archiveHabit: (id: string) => Promise<void>
  checkInHabit: (id: string, note: string) => Promise<void>

  /** Apply XP recorded by the database and show the reward */
  applyXP: (xp: XPTransactionDTO | null | undefined) => void
}

let bootstrapping: Promise<void> | null = null

function announceRollover(result: RolloverResult): void {
  if (result.streaksReset) {
    toast.error('A penalty quest was not finished in time, so your habit streaks were reset.', {
      title: 'Streaks reset',
      duration: 9000
    })
  }
  if (result.penaltiesCreated > 0) {
    toast.warning('You missed a daily quest. A penalty quest is waiting for you today.', {
      title: 'Penalty quest',
      duration: 9000
    })
  }
}

export const useCoreStore = create<CoreState & CoreActions>()((set, get) => ({
  ready: false,
  error: null,
  board: null,
  habits: [],
  focus: null,

  bootstrap: () => {
    if (!window.ascendant) return Promise.resolve()
    bootstrapping ??= (async () => {
      try {
        await startXPSync()
        announceRollover(await coreApi.rollover())
        await get().refreshAll()
        set({ ready: true, error: null })
      } catch (error) {
        console.error('[Core] Startup failed', error)
        // Pages stop showing "Loading…"; the banner explains and offers a retry
        set({ ready: true, error: errorMessage(error) })
        bootstrapping = null
      }
    })()
    return bootstrapping
  },

  retry: () => get().bootstrap(),

  newDay: async () => {
    announceRollover(await coreApi.rollover())
    await get().refreshAll()
  },

  refreshBoard: async () => set({ board: await coreApi.quests.board() }),
  refreshHabits: async () => set({ habits: await coreApi.habits.list() }),
  refreshFocus: async () => set({ focus: await coreApi.focus.summary() }),
  refreshAll: async () => {
    await Promise.all([get().refreshBoard(), get().refreshHabits(), get().refreshFocus()])
  },

  createQuest: async (input) => {
    await coreApi.quests.create(input)
    await get().refreshBoard()
  },
  updateQuest: async (id, input) => {
    await coreApi.quests.update(id, input)
    await get().refreshBoard()
  },
  archiveQuest: async (id) => {
    await coreApi.quests.archive(id)
    await get().refreshBoard()
  },
  deleteQuest: async (id) => {
    await coreApi.quests.remove(id)
    await get().refreshBoard()
  },
  completeQuest: async (id, note) => {
    const result = await coreApi.quests.complete(id, note)
    get().applyXP(result.xpTransaction)
    await get().refreshBoard()
  },

  createHabit: async (input) => {
    await coreApi.habits.create(input)
    await get().refreshHabits()
  },
  archiveHabit: async (id) => {
    await coreApi.habits.archive(id)
    await get().refreshHabits()
  },
  checkInHabit: async (id, note) => {
    const result = await coreApi.habits.checkIn(id, note)
    get().applyXP(result.xpTransaction)
    await get().refreshHabits()
  },

  applyXP: (xp) => {
    if (!xp) return
    ingestFromDatabase(xp)
    toast.success(`+${xp.amount} XP · ${xp.reason ?? xp.source.name}`, { duration: 3500 })
  }
}))

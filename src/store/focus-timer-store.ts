/**
 * Ascendant - Focus timer.
 *
 * Time is measured from timestamps, not by counting ticks, so it stays
 * accurate when the window is in the background. The running session is
 * saved to localStorage; if the app closes mid-session it comes back paused
 * at the last moment it was seen, so time with the app closed never counts.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FocusSessionDTO } from '@shared/core/types'
import { coreApi, errorMessage } from '@/lib/core-api'
import { useCoreStore } from './core-store'
import { toast } from '@/components/toast'

interface FocusTimerState {
  session: FocusSessionDTO | null
  /** Focus time banked before the current run (ms) */
  accumulatedMs: number
  /** When the current run started (epoch ms), null while paused */
  runningSince: number | null
  /** Last time the app saw the timer running (epoch ms) */
  lastSeen: number | null
  busy: boolean
}

interface FocusTimerActions {
  start: (input: { plannedMinutes: number; questId?: string | null; label?: string }) => Promise<void>
  pause: () => void
  resume: () => void
  /** Called by the engine when the planned time is reached */
  finish: () => Promise<void>
  abandon: () => Promise<void>
  /** Active focus time so far, in ms */
  elapsedMs: (now?: number) => number
  touch: () => void
  /** Drop a saved session the database no longer considers running (e.g. after a crash) */
  reconcile: () => Promise<void>
}

export const useFocusTimer = create<FocusTimerState & FocusTimerActions>()(
  persist(
    (set, get) => ({
      session: null,
      accumulatedMs: 0,
      runningSince: null,
      lastSeen: null,
      busy: false,

      elapsedMs: (now = Date.now()) => {
        const { accumulatedMs, runningSince } = get()
        return accumulatedMs + (runningSince ? now - runningSince : 0)
      },

      start: async (input) => {
        if (get().session) return
        set({ busy: true })
        try {
          const session = await coreApi.focus.start(input)
          const now = Date.now()
          set({ session, accumulatedMs: 0, runningSince: now, lastSeen: now })
        } catch (error) {
          toast.error(errorMessage(error))
        } finally {
          set({ busy: false })
        }
      },

      pause: () => {
        const { runningSince, accumulatedMs } = get()
        if (!runningSince) return
        set({ accumulatedMs: accumulatedMs + (Date.now() - runningSince), runningSince: null })
      },

      resume: () => {
        if (!get().session || get().runningSince) return
        const now = Date.now()
        set({ runningSince: now, lastSeen: now })
      },

      finish: async () => {
        const { session, busy } = get()
        if (!session || busy) return
        set({ busy: true })
        const activeSeconds = Math.floor(get().elapsedMs() / 1000)
        try {
          const result = await coreApi.focus.finish(session.id, activeSeconds)
          set({ session: null, accumulatedMs: 0, runningSince: null, lastSeen: null })
          const core = useCoreStore.getState()
          core.applyXP(result.xpTransaction)
          await Promise.all([core.refreshFocus(), core.refreshBoard()])
          const message = result.questCompletion
            ? `Quest complete: ${session.label}`
            : `${session.plannedMinutes} minutes of focus, done.`
          toast.success(message, { title: 'Focus session complete', duration: 6000 })
          if ('Notification' in window && document.hidden) {
            new Notification('Focus session complete', { body: message })
          }
        } catch (error) {
          toast.error(errorMessage(error))
        } finally {
          set({ busy: false })
        }
      },

      abandon: async () => {
        const { session } = get()
        if (!session) return
        const activeSeconds = Math.floor(get().elapsedMs() / 1000)
        set({ session: null, accumulatedMs: 0, runningSince: null, lastSeen: null })
        try {
          await coreApi.focus.abandon(session.id, activeSeconds)
          await useCoreStore.getState().refreshFocus()
        } catch (error) {
          toast.error(errorMessage(error))
        }
      },

      reconcile: async () => {
        const { session } = get()
        if (!session) return
        try {
          const stored = await coreApi.focus.get(session.id)
          if (stored?.status !== 'running') set({ session: null, accumulatedMs: 0, runningSince: null, lastSeen: null })
        } catch (error) {
          console.error('[Focus] Could not check the saved session', error)
        }
      },

      touch: () => {
        if (get().runningSince) set({ lastSeen: Date.now() })
      }
    }),
    {
      name: 'ascendant-focus-timer',
      version: 1,
      partialize: (s) => ({ session: s.session, accumulatedMs: s.accumulatedMs, runningSince: s.runningSince, lastSeen: s.lastSeen }),
      // Restore a session that was running when the app closed as paused at lastSeen
      merge: (persisted, current) => {
        const stored = { ...current, ...(persisted as Partial<FocusTimerState>) }
        if (stored.session && stored.runningSince) {
          const seenUntil = Math.max(stored.runningSince, stored.lastSeen ?? stored.runningSince)
          stored.accumulatedMs += seenUntil - stored.runningSince
          stored.runningSince = null
        }
        return stored
      }
    }
  )
)

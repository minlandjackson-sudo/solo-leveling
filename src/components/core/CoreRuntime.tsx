/**
 * Ascendant - Background runtime for the core loop. Renders nothing.
 *
 * - Loads XP and runs the daily rollover at startup
 * - Notices when the day changes while the app is open
 * - Drives the focus timer: finishes the session when its time is up
 */

import { useEffect } from 'react'
import { toDayKey } from '@shared/core/rules'
import { useCoreStore } from '@/store/core-store'
import { useFocusTimer } from '@/store/focus-timer-store'

export function CoreRuntime() {
  const bootstrap = useCoreStore((s) => s.bootstrap)
  const newDay = useCoreStore((s) => s.newDay)

  useEffect(() => {
    void bootstrap().then(() => useFocusTimer.getState().reconcile())
  }, [bootstrap])

  // Day change while the app is open
  useEffect(() => {
    let day = toDayKey(new Date())
    const id = window.setInterval(() => {
      const now = toDayKey(new Date())
      if (now !== day) {
        day = now
        void newDay()
      }
    }, 30_000)
    return () => window.clearInterval(id)
  }, [newDay])

  // Focus timer engine
  useEffect(() => {
    let ticks = 0
    const id = window.setInterval(() => {
      const timer = useFocusTimer.getState()
      if (!timer.session || !timer.runningSince) return
      if (++ticks % 5 === 0) timer.touch()
      if (timer.elapsedMs() >= timer.session.plannedMinutes * 60_000) void timer.finish()
    }, 1000)
    // Record the last moment the timer ran when the window closes
    const onUnload = () => useFocusTimer.getState().touch()
    window.addEventListener('beforeunload', onUnload)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('beforeunload', onUnload)
    }
  }, [])

  return null
}

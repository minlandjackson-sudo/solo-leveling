/**
 * Ascendant - Top bar pill showing the running focus session. Click to open the timer.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pause, Timer } from 'lucide-react'
import { useFocusTimer } from '@/store/focus-timer-store'
import { formatClock } from '@/modules/focus/format'

export function FocusPill() {
  const navigate = useNavigate()
  const session = useFocusTimer((s) => s.session)
  const runningSince = useFocusTimer((s) => s.runningSince)
  const elapsedMs = useFocusTimer((s) => s.elapsedMs)
  const [, tick] = useState(0)

  useEffect(() => {
    if (!session) return
    const id = window.setInterval(() => tick((n) => n + 1), 1000)
    return () => window.clearInterval(id)
  }, [session])

  if (!session) return null
  const remaining = session.plannedMinutes * 60_000 - elapsedMs()
  const paused = runningSince === null

  return (
    <button
      onClick={() => navigate('/focus')}
      title={`Focus: ${session.label}`}
      className="flex h-8 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 font-mono text-xs font-semibold tabular-nums text-primary transition-colors hover:bg-primary/20"
    >
      {paused ? <Pause className="h-3.5 w-3.5" /> : <Timer className="h-3.5 w-3.5 animate-pulse" />}
      {formatClock(remaining)}
    </button>
  )
}

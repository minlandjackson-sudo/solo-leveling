/**
 * Ascendant - Focus Timer page.
 *
 * Pick a length (or a timer-proof quest), start, and the session finishes on
 * its own when the time is up. Pauses don't count toward the time. A finished
 * session tied to a quest completes it; a free session pays XP per minute.
 */

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, Pause, Play, Square, Swords, Timer, XCircle } from 'lucide-react'
import { FOCUS_MAX_MINUTES, FOCUS_MIN_MINUTES, focusSessionXP } from '@shared/core/rules'
import { Button } from '@/components/ui/Button'
import { Field, TextInput } from '@/components/ui/Field'
import { PageHeader, SectionTitle } from '@/components/ui/PageHeader'
import { useCoreStore } from '@/store/core-store'
import { useFocusTimer } from '@/store/focus-timer-store'
import { cn } from '@/utils/cn'
import { formatClock } from './format'

const PRESETS = [15, 25, 50, 90]

/** Re-renders every half second while mounted */
function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [active])
  return now
}

function Ring({ progress, children }: { progress: number; children: React.ReactNode }) {
  const r = 120
  const c = 2 * Math.PI * r
  return (
    <div className="relative mx-auto flex h-72 w-72 items-center justify-center">
      <svg viewBox="0 0 280 280" className="absolute inset-0 -rotate-90">
        <circle cx="140" cy="140" r={r} fill="none" stroke="hsl(var(--secondary))" strokeWidth="10" />
        <circle
          cx="140"
          cy="140"
          r={r}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, progress)))}
          style={{ transition: 'stroke-dashoffset 0.5s linear', filter: 'drop-shadow(0 0 12px hsl(var(--primary) / 0.5))' }}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}

function ActiveSession() {
  const { session, runningSince, busy, pause, resume, abandon, elapsedMs } = useFocusTimer()
  const now = useNow(true)
  if (!session) return null
  const plannedMs = session.plannedMinutes * 60_000
  const elapsed = elapsedMs(now)
  const paused = runningSince === null

  return (
    <div className="panel panel-accent px-6 py-8">
      <Ring progress={elapsed / plannedMs}>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{paused ? 'Paused' : 'Focusing'}</div>
        <div className="mt-1 font-display text-6xl font-bold tabular-nums text-foreground">{formatClock(plannedMs - elapsed)}</div>
        <div className="mx-auto mt-2 max-w-[200px] truncate text-sm text-muted-foreground">{session.label}</div>
      </Ring>
      <div className="mt-6 flex justify-center gap-2">
        {paused ? (
          <Button variant="primary" size="lg" onClick={resume} disabled={busy}>
            <Play className="h-4 w-4" /> Resume
          </Button>
        ) : (
          <Button variant="secondary" size="lg" onClick={pause} disabled={busy}>
            <Pause className="h-4 w-4" /> Pause
          </Button>
        )}
        <Button
          variant="ghost"
          size="lg"
          disabled={busy}
          onClick={() => {
            if (window.confirm('Give up this session? It will not count.')) void abandon()
          }}
        >
          <Square className="h-4 w-4" /> Give up
        </Button>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        {session.questId ? 'Completes the quest when the timer reaches zero.' : 'The session ends on its own when the timer reaches zero.'}{' '}
        You can switch pages; the timer keeps going.
      </p>
    </div>
  )
}

function SessionSetup() {
  const [params, setParams] = useSearchParams()
  const board = useCoreStore((s) => s.board)
  const start = useFocusTimer((s) => s.start)
  const busy = useFocusTimer((s) => s.busy)

  const timerQuests = useMemo(
    () => [...(board?.dailies ?? []), ...(board?.quests ?? [])].filter((q) => q.quest.proof === 'timer' && !q.completion).map((q) => q.quest),
    [board]
  )

  const [questId, setQuestId] = useState<string | null>(params.get('quest'))
  const quest = timerQuests.find((q) => q.id === questId) ?? null
  const [minutes, setMinutes] = useState(25)
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (quest?.focusMinutes) setMinutes(quest.focusMinutes)
  }, [quest])

  const valid = Number.isInteger(minutes) && minutes >= FOCUS_MIN_MINUTES && minutes <= FOCUS_MAX_MINUTES && (!quest || minutes >= (quest.focusMinutes ?? 0))

  return (
    <div className="panel panel-accent space-y-6 px-6 py-7">
      <Ring progress={0}>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Ready</div>
        <div className="mt-1 font-display text-6xl font-bold tabular-nums text-foreground">{formatClock(minutes * 60_000)}</div>
        <div className="mt-2 text-sm text-primary">
          {quest ? `Completes quest · +${quest.xp} XP` : `+${focusSessionXP(minutes * 60)} XP when finished`}
        </div>
      </Ring>

      {timerQuests.length > 0 && (
        <Field label="Focus on a quest">
          <select
            value={questId ?? ''}
            onChange={(e) => {
              const id = e.target.value || null
              setQuestId(id)
              setParams(id ? { quest: id } : {}, { replace: true })
            }}
            className="h-10 w-full rounded-lg border border-input bg-background/60 px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">No quest, just focus</option>
            {timerQuests.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title} · {q.focusMinutes} min
              </option>
            ))}
          </select>
        </Field>
      )}

      {!quest && (
        <Field label="What are you working on? (optional)">
          <TextInput value={label} maxLength={120} onChange={(e) => setLabel(e.target.value)} placeholder="Deep work" />
        </Field>
      )}

      <div>
        <div className="mb-1.5 text-xs font-semibold text-foreground">Length</div>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={Boolean(quest && p < (quest.focusMinutes ?? 0))}
              onClick={() => setMinutes(p)}
              className={cn(
                'h-9 rounded-lg border px-3.5 text-sm font-medium transition-colors disabled:opacity-40',
                minutes === p ? 'border-primary bg-primary/15 text-primary' : 'border-border/70 text-muted-foreground hover:text-foreground'
              )}
            >
              {p} min
            </button>
          ))}
          <div className="flex items-center gap-2">
            <TextInput
              type="number"
              aria-label="Custom minutes"
              min={FOCUS_MIN_MINUTES}
              max={FOCUS_MAX_MINUTES}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="h-9 w-20"
            />
            <span className="text-xs text-muted-foreground">min</span>
          </div>
        </div>
        {quest && <p className="mt-2 text-[11px] text-muted-foreground">This quest needs at least {quest.focusMinutes} minutes.</p>}
      </div>

      <Button
        variant="primary"
        size="lg"
        className="w-full"
        disabled={!valid || busy}
        onClick={() => void start({ plannedMinutes: minutes, questId: quest?.id ?? null, label: label || undefined })}
      >
        <Play className="h-4 w-4" /> Start focus
      </Button>
    </div>
  )
}

export function FocusPage() {
  const session = useFocusTimer((s) => s.session)
  const focus = useCoreStore((s) => s.focus)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Proof of work"
        title="Focus"
        description="Timed, uninterrupted work. Quests that need focus only complete from a finished session."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {session ? <ActiveSession /> : <SessionSetup />}

        <aside className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="panel px-4 py-4">
              <Clock className="h-4 w-4 text-primary" />
              <div className="mt-2 font-display text-2xl font-bold tabular-nums text-foreground">{focus?.minutesToday ?? 0}</div>
              <div className="text-[11px] text-muted-foreground">minutes today</div>
            </div>
            <div className="panel px-4 py-4">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <div className="mt-2 font-display text-2xl font-bold tabular-nums text-foreground">{focus?.completedToday ?? 0}</div>
              <div className="text-[11px] text-muted-foreground">sessions finished</div>
            </div>
          </div>

          <div>
            <SectionTitle count={focus?.sessions.length ?? 0}>Today</SectionTitle>
            {!focus || focus.sessions.length === 0 ? (
              <p className="panel px-4 py-5 text-sm text-muted-foreground">No sessions yet today.</p>
            ) : (
              <ul className="panel divide-y divide-border/50">
                {focus.sessions.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                    {s.status === 'completed' ? (
                      s.questId ? <Swords className="h-4 w-4 shrink-0 text-primary" /> : <Timer className="h-4 w-4 shrink-0 text-primary" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm text-foreground">{s.label}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {Math.floor(s.activeSeconds / 60)} of {s.plannedMinutes} min · {new Date(s.startedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                      </div>
                    </div>
                    {s.xpAwarded > 0 && <span className="font-mono text-xs font-semibold text-primary">+{s.xpAwarded}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

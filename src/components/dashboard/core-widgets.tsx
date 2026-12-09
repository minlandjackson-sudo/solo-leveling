/**
 * Ascendant - Dashboard widgets for the core loop: today's quests, habits and focus.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Flame, Play, ShieldAlert, Timer } from 'lucide-react'
import type { QuestDTO } from '@shared/core/types'
import { CompleteQuestDialog } from '@/modules/quests/QuestDialogs'
import { formatClock } from '@/modules/focus/format'
import { useCoreStore } from '@/store/core-store'
import { useFocusTimer } from '@/store/focus-timer-store'
import { cn } from '@/utils/cn'
import { OpenLink, WidgetHeader } from './widgets'

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-4 text-center text-xs text-muted-foreground">{children}</p>
}

export function TodayWidget() {
  const navigate = useNavigate()
  const board = useCoreStore((s) => s.board)
  const [completing, setCompleting] = useState<QuestDTO | null>(null)

  const penalty = board?.penalties.find((p) => !p.completion)
  const items = [...(board?.dailies ?? []), ...(board?.quests ?? [])]
  const open = items.filter((q) => !q.completion)
  const done = items.length - open.length

  return (
    <>
      <WidgetHeader title="Today's quests" action={<OpenLink to="/quests" label="All quests" />} />
      {penalty && (
        <button
          onClick={() => setCompleting(penalty.quest)}
          className="mb-3 flex w-full items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2.5 text-left"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-destructive" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">{penalty.quest.title}</span>
            <span className="text-[11px] text-muted-foreground">Clear it today or your habit streaks reset</span>
          </span>
        </button>
      )}
      {items.length === 0 ? (
        <Empty>No quests yet. Add one on the Quests page.</Empty>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{done} of {items.length} done</span>
            <span className="font-mono text-primary">{open.reduce((s, q) => s + q.quest.xp, 0)} XP open</span>
          </div>
          <ul className="space-y-1.5">
            {open.slice(0, 5).map(({ quest }) => (
              <li key={quest.id} className="flex items-center gap-3 rounded-lg bg-secondary/30 px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{quest.title}</span>
                <span className="font-mono text-[11px] text-primary">+{quest.xp}</span>
                <button
                  onClick={() => (quest.proof === 'timer' ? navigate(`/focus?quest=${quest.id}`) : setCompleting(quest))}
                  aria-label={quest.proof === 'timer' ? `Start focus for ${quest.title}` : `Complete ${quest.title}`}
                  className="widget-action rounded-md p-1 text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary"
                >
                  {quest.proof === 'timer' ? <Timer className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                </button>
              </li>
            ))}
            {open.length === 0 && <Empty>Everything is done for today. Nice.</Empty>}
            {open.length > 5 && <li className="px-3 text-[11px] text-muted-foreground">+{open.length - 5} more</li>}
          </ul>
        </>
      )}
      <CompleteQuestDialog quest={completing} onClose={() => setCompleting(null)} />
    </>
  )
}

export function HabitsWidget() {
  const habits = useCoreStore((s) => s.habits)
  const done = habits.filter((h) => h.doneToday).length

  return (
    <>
      <WidgetHeader title="Habits" action={<OpenLink to="/habits" />} />
      {habits.length === 0 ? (
        <Empty>No habits yet.</Empty>
      ) : (
        <>
          <div className="mb-3 text-[11px] text-muted-foreground">{done} of {habits.length} checked in</div>
          <ul className="space-y-2">
            {habits.slice(0, 5).map((h) => (
              <li key={h.habit.id} className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                    h.doneToday ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
                  )}
                >
                  {h.doneToday && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1 truncate text-foreground">{h.habit.title}</span>
                <span className="flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground">
                  <Flame className={cn('h-3 w-3', h.currentStreak > 0 && 'text-primary')} />
                  {h.currentStreak}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export function FocusWidget() {
  const navigate = useNavigate()
  const focus = useCoreStore((s) => s.focus)
  const session = useFocusTimer((s) => s.session)
  const elapsedMs = useFocusTimer((s) => s.elapsedMs)

  return (
    <>
      <WidgetHeader title="Focus" action={<OpenLink to="/focus" />} />
      <div className="flex items-end gap-2">
        <span className="font-display text-4xl font-bold tabular-nums text-foreground">{focus?.minutesToday ?? 0}</span>
        <span className="mb-1 text-xs text-muted-foreground">min today</span>
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">{focus?.completedToday ?? 0} sessions finished</div>
      <button
        onClick={() => navigate('/focus')}
        className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-primary/10 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
      >
        {session ? (
          <>
            <Timer className="h-4 w-4" /> {formatClock(session.plannedMinutes * 60_000 - elapsedMs())} left
          </>
        ) : (
          <>
            <Play className="h-4 w-4" /> Start a session
          </>
        )}
      </button>
    </>
  )
}

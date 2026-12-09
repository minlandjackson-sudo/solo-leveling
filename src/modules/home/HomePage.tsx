/**
 * Ascendant - Home: the page the app opens on.
 *
 * Everything needed for today in one place: level and rank, any penalty,
 * open quests with their actions, habits to check in, and the focus timer.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Flame, Play, Plus, ShieldAlert, Timer, Trophy } from 'lucide-react'
import type { HabitWithStats, QuestDTO } from '@shared/core/types'
import { Button } from '@/components/ui/Button'
import { useLeveling, usePlayer, useXPStore } from '@/modules/player'
import { CompleteQuestDialog, NewQuestDialog } from '@/modules/quests/QuestDialogs'
import { CheckInDialog } from '@/modules/habits/HabitsPage'
import { formatClock } from '@/modules/focus/format'
import { useCoreStore } from '@/store/core-store'
import { useFocusTimer } from '@/store/focus-timer-store'
import { cn } from '@/utils/cn'

function greeting(hour: number): string {
  if (hour < 5) return 'Burning the midnight oil'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

function Hero() {
  const { profile } = usePlayer()
  const { levelInfo, rankInfo, playerClass } = useLeveling()
  const dailyXP = useXPStore((s) => s.dailyXP)
  const board = useCoreStore((s) => s.board)
  const habits = useCoreStore((s) => s.habits)
  const focus = useCoreStore((s) => s.focus)

  const now = new Date()
  const name = profile?.displayName?.split(' ')[0]
  const allQuests = [...(board?.dailies ?? []), ...(board?.quests ?? [])]
  const openQuests = allQuests.filter((q) => !q.completion).length
  const habitsLeft = habits.filter((h) => !h.doneToday).length
  const percent = Math.round(levelInfo.progress * 100)
  const rank = rankInfo.current

  const summary = [
    allQuests.length === 0 ? 'no quests yet' : openQuests > 0 ? `${plural(openQuests, 'quest')} open` : 'all quests done',
    habits.length > 0 ? (habitsLeft > 0 ? `${plural(habitsLeft, 'habit')} to check in` : 'habits done') : null,
    `${focus?.minutesToday ?? 0} min focused`
  ].filter(Boolean)

  return (
    <section className="panel panel-accent grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_300px] md:items-center">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
          {now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-foreground md:text-4xl">
          {greeting(now.getHours())}
          {name ? `, ${name}` : ''}.
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Today: {summary.join(' · ')}
          {dailyXP > 0 && <span className="font-mono font-semibold text-primary"> · +{dailyXP} XP</span>}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 font-display text-xl font-bold"
          style={{
            borderColor: `hsl(${rank.rankColor} / 0.6)`,
            color: `hsl(${rank.rankColor})`,
            background: `hsl(${rank.rankColor} / 0.1)`,
            boxShadow: `0 0 28px -8px hsl(${rank.rankColor} / 0.6)`
          }}
          title={rank.name}
        >
          {rank.badge.label}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-foreground">Level {levelInfo.level}</span>
            <span className="truncate text-xs text-muted-foreground">{playerClass.name}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-muted-foreground">
            {levelInfo.isMaxLevel
              ? 'Maximum level'
              : `${(levelInfo.xpToNextLevel - levelInfo.currentLevelXP).toLocaleString()} XP to level ${levelInfo.level + 1}`}
          </div>
        </div>
      </div>
    </section>
  )
}

function QuestList({ onComplete, onCreate }: { onComplete: (q: QuestDTO) => void; onCreate: () => void }) {
  const navigate = useNavigate()
  const board = useCoreStore((s) => s.board)
  const items = [...(board?.dailies ?? []), ...(board?.quests ?? [])]
  const open = items.filter((q) => !q.completion)
  const done = items.length - open.length

  return (
    <section className="panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="panel-title">Today&rsquo;s quests</h2>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={onCreate}>
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
          <Button size="sm" variant="ghost" onClick={() => navigate('/quests')}>
            All <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 px-6 py-10 text-center">
          <p className="font-medium text-foreground">No quests yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Add something real you want to get done today. Finishing it pays XP.</p>
          <Button variant="primary" className="mt-4" onClick={onCreate}>
            <Plus className="h-4 w-4" /> Add your first quest
          </Button>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {open.map(({ quest }) => (
              <li key={quest.id} className="flex items-center gap-3 rounded-xl border border-border/50 bg-secondary/30 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-foreground">{quest.title}</div>
                  <div className="mt-0.5 flex gap-3 text-[11px] text-muted-foreground">
                    <span className="font-mono font-semibold text-primary">+{quest.xp} XP</span>
                    <span>{quest.cadence === 'daily' ? 'Daily' : 'One time'}</span>
                    {quest.proof === 'timer' && <span>{quest.focusMinutes} min focus</span>}
                  </div>
                </div>
                {quest.proof === 'timer' ? (
                  <Button size="sm" variant="primary" onClick={() => navigate(`/focus?quest=${quest.id}`)}>
                    <Timer className="h-3.5 w-3.5" /> Focus
                  </Button>
                ) : (
                  <Button size="sm" variant="primary" onClick={() => onComplete(quest)}>
                    <Check className="h-3.5 w-3.5" /> Complete
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {open.length === 0 && (
            <p className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">Every quest for today is done. Well earned.</p>
          )}
          {done > 0 && open.length > 0 && <p className="mt-3 text-xs text-muted-foreground">{done} already done today</p>}
        </>
      )}
    </section>
  )
}

function FocusCard() {
  const navigate = useNavigate()
  const session = useFocusTimer((s) => s.session)
  const elapsedMs = useFocusTimer((s) => s.elapsedMs)
  const focus = useCoreStore((s) => s.focus)

  return (
    <section className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="panel-title">Focus</h2>
        <span className="text-xs text-muted-foreground">{focus?.minutesToday ?? 0} min today</span>
      </div>
      <button
        onClick={() => navigate('/focus')}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-[0_10px_30px_-12px_hsl(var(--primary))] transition-colors hover:bg-primary/90"
      >
        {session ? (
          <>
            <Timer className="h-5 w-5" /> {formatClock(session.plannedMinutes * 60_000 - elapsedMs())} left
          </>
        ) : (
          <>
            <Play className="h-5 w-5" /> Start focus
          </>
        )}
      </button>
    </section>
  )
}

function HabitList({ onCheckIn }: { onCheckIn: (h: HabitWithStats) => void }) {
  const navigate = useNavigate()
  const habits = useCoreStore((s) => s.habits)

  return (
    <section className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="panel-title">Habits</h2>
        <Button size="sm" variant="ghost" onClick={() => navigate('/habits')}>
          {habits.length === 0 ? (
            <>
              <Plus className="h-3.5 w-3.5" /> Add
            </>
          ) : (
            <>
              All <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </Button>
      </div>
      {habits.length === 0 ? (
        <p className="text-sm text-muted-foreground">Build a habit with daily check-ins and streaks.</p>
      ) : (
        <ul className="space-y-1.5">
          {habits.map((h) => (
            <li key={h.habit.id} className="flex items-center gap-3 py-1">
              <span className="min-w-0 flex-1 truncate text-sm text-foreground">{h.habit.title}</span>
              <span className="flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground" title="Current streak">
                <Flame className={cn('h-3 w-3', h.currentStreak > 0 && 'text-primary')} />
                {h.currentStreak}
              </span>
              {h.doneToday ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-label="Done today">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              ) : (
                <button
                  onClick={() => onCheckIn(h)}
                  aria-label={`Check in ${h.habit.title}`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function HomePage() {
  const board = useCoreStore((s) => s.board)
  const [completing, setCompleting] = useState<QuestDTO | null>(null)
  const [creating, setCreating] = useState(false)
  const [checking, setChecking] = useState<HabitWithStats | null>(null)
  const penalty = board?.penalties.find((p) => !p.completion)

  return (
    <div className="space-y-6">
      <Hero />

      {penalty && (
        <section className="panel flex items-center gap-4 border-destructive/50 px-5 py-4 shadow-[0_0_40px_-16px_hsl(var(--destructive))]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-foreground">{penalty.quest.title}</div>
            <p className="text-sm text-muted-foreground">Clear it today, or your habit streaks reset tomorrow.</p>
          </div>
          <Button variant="danger" size="sm" onClick={() => setCompleting(penalty.quest)}>
            Clear penalty
          </Button>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <QuestList onComplete={setCompleting} onCreate={() => setCreating(true)} />
        <div className="space-y-6">
          <FocusCard />
          <HabitList onCheckIn={setChecking} />
          {board?.recentlyFailedPenalty && !penalty && (
            <p className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
              <Trophy className="h-3.5 w-3.5" /> Streaks were reset by a missed penalty. Fresh start today.
            </p>
          )}
        </div>
      </div>

      <CompleteQuestDialog quest={completing} onClose={() => setCompleting(null)} />
      <NewQuestDialog open={creating} onClose={() => setCreating(false)} />
      <CheckInDialog habit={checking} onClose={() => setChecking(null)} />
    </div>
  )
}

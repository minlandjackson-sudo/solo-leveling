/**
 * Ascendant - Quests page: today's penalty, daily quests and one-off quests.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Archive, CalendarDays, Check, Flame, MoreHorizontal, NotebookPen, Plus, Repeat, ScrollText, ShieldAlert, Timer, Trash2 } from 'lucide-react'
import type { QuestCadence, QuestDTO, QuestWithCompletion } from '@shared/core/types'
import { Button } from '@/components/ui/Button'
import { EmptyState, PageHeader, SectionTitle } from '@/components/ui/PageHeader'
import { toast } from '@/components/toast'
import { errorMessage } from '@/lib/core-api'
import { useCoreStore } from '@/store/core-store'
import { cn } from '@/utils/cn'
import { CompleteQuestDialog, NewQuestDialog } from './QuestDialogs'

function formatDay(day: string, today: string): string {
  if (day === today) return 'Today'
  const date = new Date(`${day}T12:00:00`)
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function QuestMenu({ quest }: { quest: QuestDTO }) {
  const [open, setOpen] = useState(false)
  const archiveQuest = useCoreStore((s) => s.archiveQuest)
  const deleteQuest = useCoreStore((s) => s.deleteQuest)

  const run = async (action: () => Promise<void>, message: string) => {
    setOpen(false)
    try {
      await action()
      toast.info(message)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label="Quest options"
        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-lg border border-border/70 bg-popover py-1 shadow-xl">
          <button
            onMouseDown={() => run(() => archiveQuest(quest.id), quest.cadence === 'daily' ? 'Daily archived. It stops counting from tomorrow.' : 'Quest archived')}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-foreground hover:bg-secondary"
          >
            <Archive className="h-3.5 w-3.5" /> Archive
          </button>
          <button
            onMouseDown={() => run(() => deleteQuest(quest.id), 'Quest deleted')}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  )
}

function QuestRow({ item, today, onComplete }: { item: QuestWithCompletion; today: string; onComplete: (quest: QuestDTO) => void }) {
  const navigate = useNavigate()
  const { quest, completion } = item
  const done = Boolean(completion)
  const overdue = !done && quest.dueDay !== null && quest.dueDay < today

  return (
    <div className={cn('panel flex items-center gap-4 px-4 py-3.5 transition-opacity', done && 'opacity-70')}>
      <div
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
          done ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
        )}
      >
        {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </div>

      <div className="min-w-0 flex-1">
        <div className={cn('truncate font-medium text-foreground', done && 'line-through decoration-muted-foreground/60')}>{quest.title}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span className="font-mono font-semibold text-primary">+{quest.xp} XP</span>
          <span className="capitalize">{quest.difficulty}</span>
          {quest.proof === 'timer' ? (
            <span className="flex items-center gap-1"><Timer className="h-3 w-3" /> {quest.focusMinutes} min focus</span>
          ) : (
            <span className="flex items-center gap-1"><NotebookPen className="h-3 w-3" /> Note</span>
          )}
          {quest.dueDay && (
            <span className={cn('flex items-center gap-1', overdue && 'font-semibold text-destructive')}>
              <CalendarDays className="h-3 w-3" /> {overdue ? 'Overdue · ' : 'Due '}
              {formatDay(quest.dueDay, today)}
            </span>
          )}
          {completion?.note && <span className="truncate italic">“{completion.note}”</span>}
        </div>
      </div>

      {!done &&
        (quest.proof === 'timer' ? (
          <Button size="sm" variant="primary" onClick={() => navigate(`/focus?quest=${quest.id}`)}>
            <Timer className="h-3.5 w-3.5" /> Start focus
          </Button>
        ) : (
          <Button size="sm" variant="primary" onClick={() => onComplete(quest)}>
            <Check className="h-3.5 w-3.5" /> Complete
          </Button>
        ))}
      <QuestMenu quest={quest} />
    </div>
  )
}

export function QuestsPage() {
  const board = useCoreStore((s) => s.board)
  const ready = useCoreStore((s) => s.ready)
  const [creating, setCreating] = useState<QuestCadence | null>(null)
  const [completing, setCompleting] = useState<QuestDTO | null>(null)

  if (!board) {
    return <PageHeader title="Quests" description={ready ? 'Quests could not be loaded.' : 'Loading…'} />
  }

  const today = board.day
  const all = [...board.dailies, ...board.quests]
  const doneToday = board.dailies.filter((d) => d.completion).length
  const openXP = all.filter((q) => !q.completion).reduce((sum, q) => sum + q.quest.xp, 0)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        title="Quests"
        description={
          board.dailies.length > 0
            ? `${doneToday} of ${board.dailies.length} dailies done · ${openXP} XP still on the table`
            : 'Real tasks, real proof. Every completed quest pays XP.'
        }
        actions={
          <Button variant="primary" onClick={() => setCreating('once')}>
            <Plus className="h-4 w-4" /> New quest
          </Button>
        }
      />

      {board.recentlyFailedPenalty && board.penalties.length === 0 && (
        <div className="panel flex items-center gap-3 border-destructive/40 px-4 py-3 text-sm">
          <Flame className="h-4 w-4 shrink-0 text-destructive" />
          <span className="text-foreground">
            “{board.recentlyFailedPenalty.title}” ran out, so your habit streaks were reset. A fresh start today.
          </span>
        </div>
      )}

      {board.penalties.length > 0 && (
        <section>
          <SectionTitle>Penalty</SectionTitle>
          <div className="space-y-3">
            {board.penalties.map(({ quest, completion }) => (
              <div
                key={quest.id}
                className={cn(
                  'panel flex items-start gap-4 border-destructive/50 px-5 py-4',
                  !completion && 'shadow-[0_0_40px_-16px_hsl(var(--destructive))]'
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-foreground">{quest.title}</div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{quest.description}</p>
                  {completion && <p className="mt-1 text-xs text-primary">Cleared. Your streaks are safe.</p>}
                </div>
                {!completion && (
                  <Button variant="danger" size="sm" onClick={() => setCompleting(quest)}>
                    Clear penalty
                  </Button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between">
          <SectionTitle count={board.dailies.length}>
            <Repeat className="h-4 w-4 text-primary" /> Daily quests
          </SectionTitle>
          <Button size="sm" variant="ghost" onClick={() => setCreating('daily')} className="-mt-3">
            <Plus className="h-3.5 w-3.5" /> Add daily
          </Button>
        </div>
        {board.dailies.length === 0 ? (
          <p className="panel px-4 py-5 text-sm text-muted-foreground">
            Dailies reset every morning. Miss one and a penalty quest appears the next day.
          </p>
        ) : (
          <div className="space-y-2">
            {board.dailies.map((item) => (
              <QuestRow key={item.quest.id} item={item} today={today} onComplete={setCompleting} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionTitle count={board.quests.length}>
          <ScrollText className="h-4 w-4 text-primary" /> Quests
        </SectionTitle>
        {board.quests.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="No open quests"
            description="Add a one-time quest for anything you want to get done: an application, a workout, a chapter."
            action={<Button variant="primary" onClick={() => setCreating('once')}><Plus className="h-4 w-4" /> New quest</Button>}
          />
        ) : (
          <div className="space-y-2">
            {board.quests.map((item) => (
              <QuestRow key={item.quest.id} item={item} today={today} onComplete={setCompleting} />
            ))}
          </div>
        )}
      </section>

      <NewQuestDialog open={creating !== null} defaultCadence={creating ?? 'once'} onClose={() => setCreating(null)} />
      <CompleteQuestDialog quest={completing} onClose={() => setCompleting(null)} />
    </div>
  )
}

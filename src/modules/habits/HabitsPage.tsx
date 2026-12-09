/**
 * Ascendant - Habits page: daily check-ins with a proof note, streaks and a 14-day trail.
 */

import { useEffect, useState } from 'react'
import { Archive, Check, Flame, Plus, Repeat2, RotateCcw, Trophy } from 'lucide-react'
import type { HabitWithStats } from '@shared/core/types'
import { DEFAULT_HABIT_XP, NOTE_MIN_LENGTH } from '@shared/core/rules'
import { Button } from '@/components/ui/Button'
import { Field, TextArea, TextInput } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, PageHeader } from '@/components/ui/PageHeader'
import { toast } from '@/components/toast'
import { errorMessage } from '@/lib/core-api'
import { useCoreStore } from '@/store/core-store'
import { cn } from '@/utils/cn'

function NewHabitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createHabit = useCoreStore((s) => s.createHabit)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setTitle('')
      setDescription('')
      setError(null)
    }
  }, [open])

  const submit = async () => {
    try {
      await createHabit({ title, description: description || null })
      onClose()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New habit"
      description={`Check in once a day with a short note. Each check-in pays ${DEFAULT_HABIT_XP} XP and grows your streak.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={!title.trim()}>Create habit</Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <Field label="Habit">
          <TextInput autoFocus value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} placeholder="Drink 2 L of water" />
        </Field>
        <Field label="Why it matters (optional)">
          <TextArea value={description} maxLength={300} onChange={(e) => setDescription(e.target.value)} className="min-h-[64px]" />
        </Field>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

export function CheckInDialog({ habit, onClose }: { habit: HabitWithStats | null; onClose: () => void }) {
  const checkInHabit = useCoreStore((s) => s.checkInHabit)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setNote('')
    setError(null)
  }, [habit])

  const length = note.trim().length
  const submit = async () => {
    if (!habit) return
    try {
      await checkInHabit(habit.habit.id, note)
      onClose()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <Modal
      open={habit !== null}
      onClose={onClose}
      title="Check in"
      description={habit?.habit.title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={length < NOTE_MIN_LENGTH}>
            Check in · +{habit?.habit.xp} XP
          </Button>
        </>
      }
    >
      <Field label="Proof" hint={length < NOTE_MIN_LENGTH ? `${NOTE_MIN_LENGTH - length} more characters needed` : 'Looks good.'}>
        <TextArea
          autoFocus
          value={note}
          maxLength={1000}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What did you do today?"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void submit()
          }}
        />
      </Field>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </Modal>
  )
}

function HabitCard({ item, onCheckIn }: { item: HabitWithStats; onCheckIn: () => void }) {
  const archiveHabit = useCoreStore((s) => s.archiveHabit)
  const { habit, currentStreak, bestStreak, doneToday, recent, wasReset } = item

  return (
    <div className="panel panel-accent flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-foreground">{habit.title}</h3>
          {habit.description && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{habit.description}</p>}
        </div>
        <button
          onClick={async () => {
            try {
              await archiveHabit(habit.id)
              toast.info(`"${habit.title}" archived`)
            } catch (e) {
              toast.error(errorMessage(e))
            }
          }}
          aria-label={`Archive ${habit.title}`}
          title="Archive"
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Archive className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 flex items-end gap-6">
        <div>
          <div className="flex items-center gap-1.5">
            <Flame className={cn('h-5 w-5', currentStreak > 0 ? 'text-primary' : 'text-muted-foreground')} />
            <span className="font-display text-3xl font-bold tabular-nums text-foreground">{currentStreak}</span>
          </div>
          <div className="text-[11px] text-muted-foreground">day streak</div>
        </div>
        <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Trophy className="h-3.5 w-3.5" /> Best {bestStreak}
        </div>
      </div>

      {wasReset && (
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-destructive">
          <RotateCcw className="h-3 w-3" /> Streak reset by a missed penalty
        </div>
      )}

      <div className="mt-4 flex gap-1" aria-label="Last 14 days">
        {recent.map((d) => (
          <div
            key={d.day}
            title={`${d.day}${d.done ? ' · done' : ''}`}
            className={cn('h-2 flex-1 rounded-full', d.done ? 'bg-primary' : 'bg-secondary')}
          />
        ))}
      </div>

      <div className="mt-5">
        {doneToday ? (
          <div className="flex h-9 items-center justify-center gap-2 rounded-lg bg-primary/10 text-sm font-medium text-primary">
            <Check className="h-4 w-4" /> Done today
          </div>
        ) : (
          <Button variant="primary" className="w-full" onClick={onCheckIn}>
            <Check className="h-4 w-4" /> Check in · +{habit.xp} XP
          </Button>
        )}
      </div>
    </div>
  )
}

export function HabitsPage() {
  const habits = useCoreStore((s) => s.habits)
  const ready = useCoreStore((s) => s.ready)
  const [creating, setCreating] = useState(false)
  const [checking, setChecking] = useState<HabitWithStats | null>(null)

  const done = habits.filter((h) => h.doneToday).length

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Consistency"
        title="Habits"
        description={habits.length > 0 ? `${done} of ${habits.length} checked in today` : 'Small things, every day. Streaks make them stick.'}
        actions={
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> New habit
          </Button>
        }
      />

      {ready && habits.length === 0 ? (
        <EmptyState
          icon={Repeat2}
          title="No habits yet"
          description="Add one habit you want to build. Check in daily with a short note to grow your streak. A failed penalty quest resets streaks."
          action={<Button variant="primary" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> New habit</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {habits.map((item) => (
            <HabitCard key={item.habit.id} item={item} onCheckIn={() => setChecking(item)} />
          ))}
        </div>
      )}

      <NewHabitDialog open={creating} onClose={() => setCreating(false)} />
      <CheckInDialog habit={checking} onClose={() => setChecking(null)} />
    </div>
  )
}

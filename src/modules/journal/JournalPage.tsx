/**
 * Ascendant - Journal page: entries list on the left, editor on the right.
 * The first entry of a day with some substance pays a small reflection bonus.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Save, Search, Trash2 } from 'lucide-react'
import type { JournalEntryDTO } from '@shared/core/types'
import { JOURNAL_DAILY_XP, toDayKey } from '@shared/core/rules'
import { Button } from '@/components/ui/Button'
import { TextArea, TextInput } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { toast } from '@/components/toast'
import { coreApi, errorMessage } from '@/lib/core-api'
import { useCoreStore } from '@/store/core-store'
import { cn } from '@/utils/cn'

const MOODS = [
  { value: 1, emoji: '😞', label: 'Rough' },
  { value: 2, emoji: '😕', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' }
]

interface Draft {
  id?: string
  title: string
  body: string
  mood: number | null
}

const EMPTY_DRAFT: Draft = { title: '', body: '', mood: null }

function formatDay(day: string): string {
  return new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

export function JournalPage() {
  const applyXP = useCoreStore((s) => s.applyXP)
  const [entries, setEntries] = useState<JournalEntryDTO[] | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [saved, setSaved] = useState<Draft>(EMPTY_DRAFT)
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      setEntries(await coreApi.journal.list())
    } catch (e) {
      toast.error(errorMessage(e))
      setEntries([])
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const dirty = draft.title !== saved.title || draft.body !== saved.body || draft.mood !== saved.mood
  const today = toDayKey(new Date())
  const bonusPaidToday = entries?.some((e) => e.day === today && e.xpAwarded > 0) ?? false

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!entries) return []
    return q ? entries.filter((e) => e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q)) : entries
  }, [entries, query])

  const open = (entry: JournalEntryDTO | null) => {
    if (dirty && !window.confirm('Discard unsaved changes?')) return
    const next = entry ? { id: entry.id, title: entry.title, body: entry.body, mood: entry.mood } : EMPTY_DRAFT
    setDraft(next)
    setSaved(next)
  }

  const save = async () => {
    setSaving(true)
    try {
      const result = await coreApi.journal.save(draft)
      const next = { id: result.entry.id, title: result.entry.title, body: result.entry.body, mood: result.entry.mood }
      setDraft(next)
      setSaved(next)
      if (result.xpTransaction) applyXP(result.xpTransaction)
      else toast.success('Entry saved', { duration: 2000 })
      await load()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!draft.id || !window.confirm('Delete this entry? This cannot be undone.')) return
    try {
      await coreApi.journal.remove(draft.id)
      setDraft(EMPTY_DRAFT)
      setSaved(EMPTY_DRAFT)
      await load()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  // Ctrl+S saves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (dirty && !saving) void save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const editingEntry = entries?.find((e) => e.id === draft.id)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Reflection"
        title="Journal"
        description={bonusPaidToday ? 'Today’s reflection bonus is claimed.' : `Write a few lines about today to earn ${JOURNAL_DAILY_XP} XP.`}
        actions={
          <Button variant="primary" onClick={() => open(null)}>
            <Plus className="h-4 w-4" /> New entry
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search entries" className="pl-9" />
          </div>
          {entries && entries.length === 0 ? (
            <p className="panel px-4 py-5 text-sm text-muted-foreground">Your entries will show up here. They stay on this computer.</p>
          ) : (
            <ul className="panel max-h-[560px] divide-y divide-border/50 overflow-y-auto">
              {filtered.map((entry) => (
                <li key={entry.id}>
                  <button
                    onClick={() => open(entry)}
                    className={cn(
                      'w-full px-4 py-3 text-left transition-colors hover:bg-secondary/60',
                      entry.id === draft.id && 'bg-primary/10'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">{formatDay(entry.day)}</span>
                      {entry.mood && <span aria-label={MOODS[entry.mood - 1].label}>{MOODS[entry.mood - 1].emoji}</span>}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-medium text-foreground">{entry.title || entry.body.slice(0, 60) || 'Untitled'}</div>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && <li className="px-4 py-5 text-sm text-muted-foreground">No entries match.</li>}
            </ul>
          )}
        </aside>

        {entries === null ? null : (
          <section className="panel panel-accent flex min-h-[480px] flex-col p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                {editingEntry ? formatDay(editingEntry.day) : `New · ${formatDay(today)}`}
              </span>
              <div className="flex gap-1" role="radiogroup" aria-label="Mood">
                {MOODS.map((m) => (
                  <button
                    key={m.value}
                    role="radio"
                    aria-checked={draft.mood === m.value}
                    title={m.label}
                    onClick={() => setDraft((d) => ({ ...d, mood: d.mood === m.value ? null : m.value }))}
                    className={cn(
                      'h-8 w-8 rounded-lg text-lg transition-all',
                      draft.mood === m.value ? 'scale-110 bg-primary/15 ring-1 ring-primary' : 'opacity-50 grayscale hover:opacity-100 hover:grayscale-0'
                    )}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>

            <input
              value={draft.title}
              maxLength={120}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder="Title"
              className="mt-4 bg-transparent font-display text-2xl font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            />
            <TextArea
              value={draft.body}
              onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
              placeholder="What happened today? What did you learn? What will you do differently tomorrow?"
              className="mt-3 min-h-[300px] flex-1 border-none bg-transparent px-0 text-[15px] focus:ring-0"
            />

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/50 pt-4">
              <span className="text-[11px] text-muted-foreground">
                {draft.body.trim().split(/\s+/).filter(Boolean).length} words · Ctrl+S to save
              </span>
              <div className="flex gap-2">
                {draft.id && (
                  <Button variant="ghost" size="sm" onClick={remove}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                )}
                <Button variant="primary" size="sm" onClick={save} disabled={!dirty || saving || (!draft.title.trim() && !draft.body.trim())}>
                  <Save className="h-3.5 w-3.5" /> {dirty ? 'Save' : 'Saved'}
                </Button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

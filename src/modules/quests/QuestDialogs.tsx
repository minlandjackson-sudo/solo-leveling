/**
 * Ascendant - Quest dialogs: create a quest, and complete one with a proof note.
 */

import { useEffect, useState } from 'react'
import type { QuestCadence, QuestDTO, QuestProof } from '@shared/core/types'
import { FOCUS_MAX_MINUTES, FOCUS_MIN_MINUTES, NOTE_MIN_LENGTH, XP_BY_DIFFICULTY, type QuestDifficulty } from '@shared/core/rules'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Segmented, TextArea, TextInput } from '@/components/ui/Field'
import { errorMessage } from '@/lib/core-api'
import { useCoreStore } from '@/store/core-store'

export function NewQuestDialog({ open, onClose, defaultCadence = 'once' }: { open: boolean; onClose: () => void; defaultCadence?: QuestCadence }) {
  const createQuest = useCoreStore((s) => s.createQuest)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [cadence, setCadence] = useState<QuestCadence>(defaultCadence)
  const [difficulty, setDifficulty] = useState<QuestDifficulty>('normal')
  const [proof, setProof] = useState<QuestProof>('note')
  const [focusMinutes, setFocusMinutes] = useState(25)
  const [dueDay, setDueDay] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setTitle('')
    setDescription('')
    setCadence(defaultCadence)
    setDifficulty('normal')
    setProof('note')
    setFocusMinutes(25)
    setDueDay('')
    setError(null)
  }, [open, defaultCadence])

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      await createQuest({
        title,
        description: description || null,
        cadence,
        difficulty,
        proof,
        focusMinutes: proof === 'timer' ? focusMinutes : null,
        dueDay: cadence === 'once' && dueDay ? dueDay : null
      })
      onClose()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New quest"
      description="Something you will actually do. You'll need proof to claim the XP."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={saving || !title.trim()}>Create quest</Button>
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
        <Field label="Title">
          <TextInput autoFocus value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Read 20 pages of a book" />
        </Field>
        <Field label="Details (optional)">
          <TextArea value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} className="min-h-[64px]" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Repeats">
            <Segmented
              value={cadence}
              onChange={setCadence}
              options={[
                { value: 'once', label: 'One time' },
                { value: 'daily', label: 'Every day', hint: 'Missing a daily creates a penalty quest' }
              ]}
            />
          </Field>
          <Field label="Proof">
            <Segmented
              value={proof}
              onChange={setProof}
              options={[
                { value: 'note', label: 'Short note' },
                { value: 'timer', label: 'Focus timer' }
              ]}
            />
          </Field>
        </div>
        <Field label="Difficulty" hint={`Pays ${XP_BY_DIFFICULTY[difficulty]} XP`}>
          <Segmented
            value={difficulty}
            onChange={setDifficulty}
            options={(['easy', 'normal', 'hard', 'epic'] as const).map((d) => ({ value: d, label: `${d[0].toUpperCase()}${d.slice(1)} · ${XP_BY_DIFFICULTY[d]}` }))}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          {proof === 'timer' && (
            <Field label="Focus length (minutes)" hint="Completes only when a session this long finishes">
              <TextInput
                type="number"
                min={FOCUS_MIN_MINUTES}
                max={FOCUS_MAX_MINUTES}
                value={focusMinutes}
                onChange={(e) => setFocusMinutes(Number(e.target.value))}
              />
            </Field>
          )}
          {cadence === 'once' && (
            <Field label="Due date (optional)">
              <TextInput type="date" value={dueDay} onChange={(e) => setDueDay(e.target.value)} />
            </Field>
          )}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

export function CompleteQuestDialog({ quest, onClose }: { quest: QuestDTO | null; onClose: () => void }) {
  const completeQuest = useCoreStore((s) => s.completeQuest)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setNote('')
    setError(null)
  }, [quest])

  const length = note.trim().length
  const submit = async () => {
    if (!quest) return
    setSaving(true)
    setError(null)
    try {
      await completeQuest(quest.id, note)
      onClose()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={quest !== null}
      onClose={onClose}
      title={quest?.kind === 'penalty' ? 'Clear the penalty' : 'Complete quest'}
      description={quest?.title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={saving || length < NOTE_MIN_LENGTH}>
            {quest && quest.xp > 0 ? `Claim ${quest.xp} XP` : 'Mark as done'}
          </Button>
        </>
      }
    >
      <Field
        label="Proof"
        hint={length < NOTE_MIN_LENGTH ? `${NOTE_MIN_LENGTH - length} more characters needed` : 'Looks good.'}
      >
        <TextArea
          autoFocus
          value={note}
          maxLength={1000}
          onChange={(e) => setNote(e.target.value)}
          placeholder={quest?.kind === 'penalty' ? 'How did you make up for it?' : 'What exactly did you do?'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void submit()
          }}
        />
      </Field>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </Modal>
  )
}

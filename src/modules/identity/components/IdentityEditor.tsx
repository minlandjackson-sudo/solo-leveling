/**
 * SOLO LEVELING - IdentityEditor Component
 *
 * Modal editor for creating and editing identity entries.
 * Supports title, rich text description (with formatting toolbar),
 * and tags. Validates before saving.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Code,
  Link as LinkIcon,
  Minus
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { toast } from '@/components/toast'
import type { IdentityEntry, IdentityEntryInput, IdentitySectionId } from '../types'
import {
  IDENTITY_LIMITS,
  validateIdentityEntry
} from '../utils'
import { getIdentitySectionTitle } from '../constants'
import { ProfileFieldWrapper } from '@/modules/player/components/forms'

// -----------------------------------------------------------------------------
// Rich Text Toolbar
// -----------------------------------------------------------------------------

interface ToolbarButton {
  label: string
  icon: React.ComponentType<{ className?: string }>
  command: string
}

const BLOCK_COMMANDS = new Set(['formatBlock'])

const TOOLBAR_BUTTONS: ToolbarButton[] = [
  { label: 'Bold', icon: Bold, command: 'bold' },
  { label: 'Italic', icon: Italic, command: 'italic' },
  { label: 'Underline', icon: Underline, command: 'underline' },
  { label: 'Heading', icon: Heading2, command: 'formatBlock' },
  { label: 'Bullet List', icon: List, command: 'insertUnorderedList' },
  { label: 'Numbered List', icon: ListOrdered, command: 'insertOrderedList' },
  { label: 'Quote', icon: Quote, command: 'formatBlock' },
  { label: 'Code', icon: Code, command: 'formatBlock' },
  { label: 'Link', icon: LinkIcon, command: 'createLink' },
  { label: 'Divider', icon: Minus, command: 'insertHorizontalRule' }
]

function applyCommand(command: string): void {
  document.execCommand('styleWithCSS', false, 'true')
  if (command === 'formatBlock') {
    // handled by specific handler below (we use prompt-free variants)
    return
  }
  if (command === 'createLink') {
    const url = window.prompt('Enter link URL (https://...)')
    if (url && /^https?:\/\//i.test(url)) {
      document.execCommand(command, false, url)
    }
    return
  }
  document.execCommand(command, false)
}

function applyBlock(tag: string): void {
  document.execCommand('styleWithCSS', false, 'true')
  document.execCommand('formatBlock', false, tag)
}

// -----------------------------------------------------------------------------
// Editor Props
// -----------------------------------------------------------------------------

export interface IdentityEditorProps {
  /** Whether the editor is open */
  isOpen: boolean
  /** Section the entry belongs to */
  sectionId: IdentitySectionId
  /** Entry being edited (null = creating new) */
  entry?: IdentityEntry | null
  /** Called when the editor closes */
  onClose: () => void
  /** Called on save with the entry input */
  onSave: (input: IdentityEntryInput) => void
}

// -----------------------------------------------------------------------------
// Editor Component
// -----------------------------------------------------------------------------

export function IdentityEditor({
  isOpen,
  sectionId,
  entry,
  onClose,
  onSave
}: IdentityEditorProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [errors, setErrors] = useState<Partial<Record<'title' | 'description' | 'tags', string>>>({})
  const editorRef = useRef<HTMLDivElement | null>(null)

  const isEditing = Boolean(entry)
  const sectionTitle = getIdentitySectionTitle(sectionId)

  // Populate state when opening
  useEffect(() => {
    if (!isOpen) return
    setTitle(entry?.title ?? '')
    setDescription(entry?.description ?? '')
    setTags(entry?.tags ?? [])
    setTagInput('')
    setErrors({})
  }, [isOpen, entry])

// Reset the contenteditable inner HTML when description changes externally
  useEffect(() => {
    if (!isOpen || !editorRef.current) return
    editorRef.current.innerHTML = description
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const remaining = useMemo(
    () => IDENTITY_LIMITS.description - description.length,
    [description]
  )

  const handleClose = (): void => {
    onClose()
  }

  const addTag = (): void => {
    const value = tagInput.trim()
    if (!value) return
    if (value.length > IDENTITY_LIMITS.tag) {
      toast.error(`Tag must be ${IDENTITY_LIMITS.tag} characters or fewer`)
      return
    }
    if (tags.length >= IDENTITY_LIMITS.maxTags) {
      toast.error(`Maximum of ${IDENTITY_LIMITS.maxTags} tags`)
      return
    }
    if (tags.some((t) => t.toLowerCase() === value.toLowerCase())) {
      setTagInput('')
      return
    }
    setTags((prev) => [...prev, value])
    setTagInput('')
  }

  const removeTag = (tag: string): void => {
    setTags((prev) => prev.filter((t) => t !== tag))
  }

const handleDescriptionInput = (): void => {
    if (editorRef.current) {
      setDescription(editorRef.current.innerHTML)
    }
  }

  const handleSave = (): void => {
    const input: IdentityEntryInput = { title, description, tags }
    const validation = validateIdentityEntry(input)
    if (Object.keys(validation).length > 0) {
      setErrors(validation)
      const firstError = Object.values(validation)[0]
      if (firstError) toast.error(firstError)
      return
    }
    onSave(input)
  }

  // Escape to close
  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') handleClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  // Prevent body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-[560px] max-w-[95vw] flex-col overflow-hidden rounded-xl border border-border/50 bg-background shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/30 px-5 py-4">
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-foreground">
                  {isEditing ? 'Edit Entry' : 'Add Entry'}
                </h3>
                <p className="text-xs text-muted-foreground/70">{sectionTitle}</p>
              </div>
              <button
                onClick={handleClose}
                aria-label="Close editor"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors duration-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Title */}
              <ProfileFieldWrapper
                label="Title"
                required
                error={errors.title}
                count={title.length}
                maxLength={IDENTITY_LIMITS.title}
              >
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Integrity"
                  maxLength={IDENTITY_LIMITS.title}
                  className={cn(
                    'h-9 w-full rounded-md border border-border/40 bg-secondary/50 px-3 text-sm text-foreground',
                    'placeholder:text-muted-foreground/40',
                    'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary/40',
                    errors.title && 'border-destructive/60'
                  )}
                />
              </ProfileFieldWrapper>

              {/* Rich text description */}
              <ProfileFieldWrapper
                label="Description"
                description="Use the toolbar to format. Supports bold, lists, quotes, and more."
                error={errors.description}
                count={description.length}
                maxLength={IDENTITY_LIMITS.description}
              >
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-0.5 rounded-t-md border border-b-0 border-border/40 bg-secondary/40 px-2 py-1.5">
                  {TOOLBAR_BUTTONS.map((btn) => {
                    const Icon = btn.icon
                    return (
                      <button
                        key={btn.label}
                        type="button"
                        title={btn.label}
                        aria-label={btn.label}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          if (BLOCK_COMMANDS.has(btn.command)) {
                            const tag =
                              btn.label === 'Heading'
                                ? 'h3'
                                : btn.label === 'Quote'
                                  ? 'blockquote'
                                  : btn.label === 'Code'
                                    ? 'pre'
                                    : 'p'
                            applyBlock(tag)
                            handleDescriptionInput()
                          } else {
                            applyCommand(btn.command)
                            handleDescriptionInput()
                          }
                        }}
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/70',
                          'hover:bg-secondary hover:text-foreground',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    )
                  })}
                </div>
                {/* Contenteditable area */}
<div
                  ref={(el) => {
                    if (el) editorRef.current = el
                  }}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleDescriptionInput}
                  className={cn(
                    'min-h-[140px] w-full rounded-b-md border border-border/40 bg-secondary/50 px-3 py-2.5 text-sm text-foreground',
                    'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary/40',
                    'identity-editor [&_h3]:text-base [&_h3]:font-semibold',
                    '[&_blockquote]:border-l-2 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground',
                    '[&_pre]:rounded [&_pre]:bg-secondary/60 [&_pre]:p-2 [&_pre]:font-mono [&_pre]:text-xs',
                    '[&_a]:text-primary [&_a]:underline',
                    '[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5',
                    errors.description && 'border-destructive/60'
                  )}
                />
              </ProfileFieldWrapper>

              {/* Tags */}
              <ProfileFieldWrapper
                label="Tags"
                description={`Press Enter to add. Up to ${IDENTITY_LIMITS.maxTags} tags.`}
                error={errors.tags}
              >
                <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border/40 bg-secondary/50 px-2 py-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="text-primary/60 hover:text-primary"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
                        removeTag(tags[tags.length - 1])
                      }
                    }}
                    placeholder={tags.length === 0 ? 'Add tags...' : ''}
                    className="h-6 flex-1 min-w-[80px] bg-transparent text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground/50">{remaining >= 0 ? 'Formatting counts toward character limit.' : ''}</p>
              </ProfileFieldWrapper>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-border/30 px-5 py-3">
              <button
                type="button"
                onClick={handleClose}
                className={cn(
                  'flex h-8 items-center justify-center rounded-md px-3 text-xs font-medium',
                  'border border-border/40 bg-secondary/50 text-foreground hover:bg-secondary',
                  'transition-colors duration-200'
                )}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className={cn(
                  'flex h-8 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-xs font-medium',
                  'text-primary-foreground hover:bg-primary/90',
                  'transition-colors duration-200'
                )}
              >
                {isEditing ? 'Save Changes' : 'Add Entry'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}


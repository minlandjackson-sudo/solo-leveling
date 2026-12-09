/**
 * SOLO LEVELING - Toast Store
 *
 * Zustand store managing the toast notification queue.
 * Unlike the persistent notifications store (bell dropdown), this store is
 * transient - toasts are ephemeral and never persisted to disk.
 *
 * Responsibilities:
 * - Enqueue / dismiss / remove toast entries
 * - Queue management (overflow guard via maxVisible)
 * - Progress updates for long-lived toasts
 * - Viewport position + visibility configuration
 */

import { create } from 'zustand'
import type { ID } from '@/types'
import {
  DEFAULT_MAX_TOASTS,
  DEFAULT_TOAST_POSITION,
  type Toast,
  type ToastInput,
  type ToastPosition
} from '@/types/notification'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface ToastState {
  /** Active toasts (newest last) */
  toasts: Toast[]
  /** Viewport position */
  position: ToastPosition
  /** Maximum number of toasts displayed at once */
  maxVisible: number
  /** Whether the queue has been initialized */
  hydrated: boolean
}

interface ToastActions {
  /** Add a toast to the queue */
  enqueue: (input: ToastInput) => ID
  /** Dismiss a toast by id (starts exit animation) */
  dismiss: (id: ID) => void
  /** Dismiss all visible toasts */
  dismissAll: () => void
  /** Immediately remove a toast from the queue */
  removeToast: (id: ID) => void
  /** Clear the entire queue instantly */
  clearQueue: () => void
  /** Update an existing toast (e.g. progress) */
  updateToast: (id: ID, patch: Partial<Pick<Toast, 'message' | 'description' | 'progress' | 'title'>>) => void
  /** Set the viewport position */
  setPosition: (position: ToastPosition) => void
  /** Set the maximum visible toast count */
  setMaxVisible: (max: number) => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
}

export type ToastStore = ToastState & ToastActions

// -----------------------------------------------------------------------------
// Store Implementation
// -----------------------------------------------------------------------------

let toastCounter = 0

const initialState: ToastState = {
  toasts: [],
  position: DEFAULT_TOAST_POSITION,
  maxVisible: DEFAULT_MAX_TOASTS,
  hydrated: false
}

export const useToastStore = create<ToastStore>()((set) => ({
  ...initialState,

  enqueue: (input) => {
    toastCounter++
    const id = `toast-${Date.now()}-${toastCounter}`

    const toast: Toast = {
      id,
      type: input.type,
      title: input.title,
      message: input.message,
      description: input.description,
      actions: input.actions,
      // Progress toasts default to no auto-dismiss; others use type defaults
      duration:
        input.duration ??
        (input.type === 'progress' ? 0 : 4000),
      progress: input.progress ?? (input.type === 'progress' ? 0 : undefined),
      persist: input.persist ?? false,
      visible: true,
      leaving: false,
      createdAt: new Date().toISOString()
    }

    set((state) => {
      const next = [...state.toasts, toast]

      // Queue management: enforce maxVisible overflow guard.
      // The oldest (non-leaving) toasts are auto-dismissed to keep the
      // queue within the configured limit.
      let toasts = next
      if (next.length > state.maxVisible) {
        const overflow = next.length - state.maxVisible
        const removable = next.filter((t) => !t.leaving).slice(0, overflow)
        if (removable.length > 0) {
          const leavingIds = new Set(removable.map((t) => t.id))
          toasts = next.map((t) =>
            leavingIds.has(t.id) ? { ...t, leaving: true, visible: false } : t
          )
        }
      }

      return { toasts }
    })

    return id
  },

  dismiss: (id) => {
    set((state) => ({
      toasts: state.toasts.map((t) =>
        t.id === id ? { ...t, visible: false, leaving: true } : t
      )
    }))
  },

  dismissAll: () => {
    set((state) => ({
      toasts: state.toasts.map((t) => ({ ...t, visible: false, leaving: true }))
    }))
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }))
  },

  clearQueue: () => {
    set({ toasts: [] })
  },

  updateToast: (id, patch) => {
    set((state) => ({
      toasts: state.toasts.map((t) =>
        t.id === id ? { ...t, ...patch } : t
      )
    }))
  },

  setPosition: (position) => {
    set({ position })
  },

  setMaxVisible: (max) => {
    set((state) => {
      // If reducing the cap, overflow the oldest toasts
      let toasts = state.toasts
      if (state.toasts.length > max) {
        const overflow = state.toasts.length - max
        const removable = state.toasts.filter((t) => !t.leaving).slice(0, overflow)
        const leavingIds = new Set(removable.map((t) => t.id))
        toasts = state.toasts.map((t) =>
          leavingIds.has(t.id) ? { ...t, leaving: true, visible: false } : t
        )
      }
      return { maxVisible: max, toasts }
    })
  },

  setHydrated: (hydrated) => {
    set({ hydrated })
  }
}))

// -----------------------------------------------------------------------------
// Selector Helpers
// -----------------------------------------------------------------------------

/** Selector for the visible (non-leaving) toast count */
export function selectVisibleCount(state: ToastStore): number {
  return state.toasts.filter((t) => t.visible).length
}

/** Selector for toasts ordered oldest-first (bottom-anchored) */
export function selectActiveToasts(state: ToastStore): Toast[] {
  return state.toasts.filter((t) => t.visible || t.leaving)
}


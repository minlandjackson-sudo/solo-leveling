/**
 * SOLO LEVELING - useToast Hook / Toast API
 *
 * Reusable programmatic API for creating and managing toast notifications.
 * Can be used as a React hook or via the static-style helpers:
 *
 * ```ts
 * // Hook usage
 * const { toast } = useToast()
 * toast.success('Quest completed!')
 *
 * // Static-style usage (no hook needed)
 * import { toast } from '@/components/toast'
 * toast.error('Failed to save')
 *
 * // Progress toasts
 * const id = toast.progress('Uploading...', 0)
 * toast.update(id, { progress: 50, message: 'Uploading... 50%' })
 * toast.dismiss(id)
 * ```
 */

import { useCallback, useEffect, useRef } from 'react'
import type { ID } from '@/types'
import {
  TOAST_DURATION,
  type Toast,
  type ToastAction,
  type ToastInput
} from '@/types/notification'
import { useToastStore } from './toast-store'

// -----------------------------------------------------------------------------
// Internal helpers
// -----------------------------------------------------------------------------

/**
 * Resolves the default duration for a toast input.
 * Progress toasts persist until dismissed; other types use per-type defaults.
 */
function resolveDuration(input: ToastInput): number {
  if (input.persist) return 0
  if (typeof input.duration === 'number') return input.duration
  if (input.type === 'progress') return 0
  return TOAST_DURATION[input.type] ?? 4000
}

// -----------------------------------------------------------------------------
// Core API factory
// -----------------------------------------------------------------------------

/** Raw toast API surface (without React hook wrapper) */
export interface ToastApi {
  /** Show a toast with full control */
  toast: (input: ToastInput) => ID
  /** Show a success toast */
  success: (message: string, options?: Partial<Omit<ToastInput, 'type' | 'message'>>) => ID
  /** Show an error toast */
  error: (message: string, options?: Partial<Omit<ToastInput, 'type' | 'message'>>) => ID
  /** Show a warning toast */
  warning: (message: string, options?: Partial<Omit<ToastInput, 'type' | 'message'>>) => ID
  /** Show an information toast */
  info: (message: string, options?: Partial<Omit<ToastInput, 'type' | 'message'>>) => ID
  /** Show a progress toast */
  progress: (
    message: string,
    progress?: number,
    options?: Partial<Omit<ToastInput, 'type' | 'message' | 'progress'>>
  ) => ID
  /** Dismiss a toast by id */
  dismiss: (id: ID) => void
  /** Dismiss all toasts */
  dismissAll: () => void
  /** Update an existing toast */
  update: (
    id: ID,
    patch: Partial<Pick<Toast, 'message' | 'description' | 'progress' | 'title'>>
  ) => void
}

/**
 * Builds the toast API bound to the given dismiss callback.
 * The dismiss callback allows callers to clean up timers on dismissal.
 */
function createToastApi(onDismissRequest: (id: ID) => void): ToastApi {
  const base = (input: ToastInput): ID => {
    const duration = resolveDuration(input)
    return useToastStore.getState().enqueue({ ...input, duration })
  }

  const success = (
    message: string,
    options?: Partial<Omit<ToastInput, 'type' | 'message'>>
  ): ID => base({ type: 'success', message, ...options })

  const error = (
    message: string,
    options?: Partial<Omit<ToastInput, 'type' | 'message'>>
  ): ID => base({ type: 'error', message, ...options })

  const warning = (
    message: string,
    options?: Partial<Omit<ToastInput, 'type' | 'message'>>
  ): ID => base({ type: 'warning', message, ...options })

  const info = (
    message: string,
    options?: Partial<Omit<ToastInput, 'type' | 'message'>>
  ): ID => base({ type: 'info', message, ...options })

  const progress = (
    message: string,
    progressValue = 0,
    options?: Partial<Omit<ToastInput, 'type' | 'message' | 'progress'>>
  ): ID => base({ type: 'progress', message, progress: progressValue, ...options })

  const dismiss = (id: ID): void => onDismissRequest(id)

  const dismissAll = (): void => {
    useToastStore.getState().dismissAll()
  }

  const update: ToastApi['update'] = (id, patch) => {
    useToastStore.getState().updateToast(id, patch)
  }

  return { toast: base, success, error, warning, info, progress, dismiss, dismissAll, update }
}

// -----------------------------------------------------------------------------
// Static-style API (usable outside React components)
// -----------------------------------------------------------------------------

/**
 * Singleton toast API for imperative usage outside React.
 * Auto-dismiss timers scheduled through this API are managed internally.
 */
export const toast: ToastApi = createToastApi((id) => {
  useToastStore.getState().dismiss(id)
})

// -----------------------------------------------------------------------------
// React Hook
// -----------------------------------------------------------------------------

/**
 * React hook returning the toast API.
 * Auto-dismiss timers are tracked and cleaned up when the component unmounts.
 */
export function useToast(): ToastApi {
  const timersRef = useRef<Map<ID, ReturnType<typeof setTimeout>>>(new Map())
  const timers = timersRef.current

  // Clean up all timers on unmount
  useEffect(() => {
    const active = timersRef.current
    return () => {
      active.forEach((timer) => clearTimeout(timer))
      active.clear()
    }
  }, [])

  const handleDismiss = useCallback(
    (id: ID) => {
      const timer = timers.get(id)
      if (timer) {
        clearTimeout(timer)
        timers.delete(id)
      }
      useToastStore.getState().dismiss(id)
    },
    [timers]
  )

  // Wrap the singleton base `toast` to also schedule auto-dismiss timers
  const toastWithTimer = useCallback(
    (input: ToastInput): ID => {
      const id = toast.toast(input)

      const shouldAutoDismiss =
        !input.persist && input.type !== 'progress' && input.duration !== 0

      if (shouldAutoDismiss) {
        const duration = resolveDuration(input)
        if (duration > 0) {
          const timer = setTimeout(() => {
            timers.delete(id)
            handleDismiss(id)
          }, duration)
          timers.set(id, timer)
        }
      }

      return id
    },
    [handleDismiss, timers]
  )

  return {
    toast: toastWithTimer,
    success: toast.success,
    error: toast.error,
    warning: toast.warning,
    info: toast.info,
    progress: toast.progress,
    dismiss: handleDismiss,
    dismissAll: toast.dismissAll,
    update: toast.update
  }
}

// Re-export types for convenience
export type { ToastInput, ToastAction }


/**
 * SOLO LEVELING - Notification Types
 *
 * Type definitions for the toast notification system.
 * These types are shared between the toast store, the useToast
 * hook, and the ToastCard/ToastViewport components.
 *
 * The system supports five visual types:
 * - success / error / warning / info (auto-dismissing toasts)
 * - progress (long-lived toasts with an updatable progress bar)
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Toast Types
// -----------------------------------------------------------------------------

/** Visual + behavioral category of a toast notification */
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'progress'

/** Supported viewport positions for the toast stack */
export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'bottom-center'

/** Action button rendered inside a toast */
export interface ToastAction {
  /** Button label */
  label: string
  /** Optional callback invoked when the action is clicked */
  onClick?: () => void
  /** Visual variant of the action button */
  variant?: 'default' | 'outline' | 'destructive' | 'ghost'
  /** Whether clicking the action also dismisses the toast */
  dismissOnClick?: boolean
}

/** Default durations (ms) for each toast type */
export const TOAST_DURATION: Record<Exclude<ToastType, 'progress'>, number> = {
  success: 4000,
  error: 6000,
  warning: 5000,
  info: 4000
}

/** Default position for the toast viewport */
export const DEFAULT_TOAST_POSITION: ToastPosition = 'bottom-right'

/** Maximum number of toasts visible simultaneously */
export const DEFAULT_MAX_TOASTS = 5

// -----------------------------------------------------------------------------
// Toast Models
// -----------------------------------------------------------------------------

/** A single toast entry managed by the store */
export interface Toast {
  /** Unique identifier */
  id: ID
  /** Toast visual type */
  type: ToastType
  /** Bold title text (optional) */
  title?: string
  /** Main message body */
  message: string
  /** Longer description shown under the message */
  description?: string
  /** Action buttons to render */
  actions?: ToastAction[]
  /** Auto-dismiss delay in ms. `0` disables auto-dismiss. */
  duration: number
  /** Progress percentage 0-100 (progress type only) */
  progress?: number
  /** Whether the toast ignores auto-dismiss entirely */
  persist?: boolean
  /** Whether the toast is currently visible */
  visible: boolean
  /** Whether the toast is being removed (exit animation) */
  leaving: boolean
  /** ISO timestamp when the toast was created */
  createdAt: ISODateString
}

/** Input accepted by the toast API (runtime fields auto-generated) */
export interface ToastInput {
  type: ToastType
  title?: string
  message: string
  description?: string
  actions?: ToastAction[]
  duration?: number
  progress?: number
  persist?: boolean
}

/** Callbacks invoked during the toast lifecycle */
export interface ToastCallbacks {
  /** Called when a toast is opened */
  onOpen?: (toast: Toast) => void
  /** Called when a toast is closed by the user */
  onClose?: (toast: Toast) => void
  /** Called when a toast auto-dismisses (timer expiry) */
  onDismiss?: (toast: Toast) => void
  /** Called when a toast action button is clicked */
  onAction?: (toast: Toast, action: ToastAction) => void
}


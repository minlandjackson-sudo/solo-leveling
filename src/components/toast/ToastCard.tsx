/**
 * SOLO LEVELING - Toast Card Component
 *
 * Renders a single toast notification with:
 * - Type-specific icon + accent color
 * - Optional title, message, and description
 * - Action buttons
 * - Progress indicator (for progress-type toasts)
 * - Auto-dismiss countdown indicator (for timed toasts)
 * - Manual close button
 */

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
  X,
  type LucideIcon
} from 'lucide-react'
import { cn } from '@/utils/cn'
import type { Toast, ToastAction } from '@/types/notification'
import { useToastStore } from './toast-store'

// -----------------------------------------------------------------------------
// Type styling
// -----------------------------------------------------------------------------

interface ToastStyles {
  icon: LucideIcon
  iconColor: string
  accent: string
  progressColor: string
  label: string
}

const TOAST_STYLES: Record<Toast['type'], ToastStyles> = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-green-500',
    accent: 'border-l-green-500',
    progressColor: 'bg-green-500',
    label: 'Success'
  },
  error: {
    icon: XCircle,
    iconColor: 'text-red-500',
    accent: 'border-l-red-500',
    progressColor: 'bg-red-500',
    label: 'Error'
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-yellow-500',
    accent: 'border-l-yellow-500',
    progressColor: 'bg-yellow-500',
    label: 'Warning'
  },
  info: {
    icon: Info,
    iconColor: 'text-blue-500',
    accent: 'border-l-blue-500',
    progressColor: 'bg-blue-500',
    label: 'Information'
  },
  progress: {
    icon: Loader2,
    iconColor: 'text-purple-500',
    accent: 'border-l-purple-500',
    progressColor: 'bg-purple-500',
    label: 'Progress'
  }
}

/** Clamp progress to 0-100 */
function clampProgress(value: number | undefined): number {
  if (value === undefined) return 0
  return Math.min(100, Math.max(0, value))
}

// -----------------------------------------------------------------------------
// Action button
// -----------------------------------------------------------------------------

function ActionButton({
  action,
  onTrigger
}: {
  action: ToastAction
  onTrigger: (action: ToastAction) => void
}) {
  return (
    <button
      onClick={() => onTrigger(action)}
      className={cn(
        'flex h-6 items-center justify-center rounded-md px-2 text-[11px] font-medium',
        'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        action.variant === 'default' &&
          'bg-primary text-primary-foreground hover:bg-primary/90',
        action.variant === 'destructive' &&
          'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        action.variant === 'outline' &&
          'border border-border/40 text-foreground hover:bg-secondary/80',
        (!action.variant || action.variant === 'ghost') &&
          'text-muted-foreground hover:text-foreground hover:bg-secondary/80'
      )}
    >
      {action.label}
    </button>
  )
}

// -----------------------------------------------------------------------------
// Toast Card
// -----------------------------------------------------------------------------

interface ToastCardProps {
  /** Toast to render */
  toast: Toast
}

export function ToastCard({ toast }: ToastCardProps) {
  const dismiss = useToastStore((s) => s.dismiss)
  const removeToast = useToastStore((s) => s.removeToast)

  const styles = TOAST_STYLES[toast.type]
  const Icon = styles.icon

  const [paused, setPaused] = useState(false)
  const [timeLeft, setTimeLeft] = useState(toast.duration)
  const [countdownElapsed, setCountdownElapsed] = useState(false)

  // Auto-dismiss countdown for timed toasts
  useEffect(() => {
    if (toast.type === 'progress' || toast.persist || toast.duration <= 0) return
    if (toast.leaving) return

    if (paused) return

    const start = Date.now()
    const remaining = timeLeft

    const timer = setInterval(() => {
      const elapsed = Date.now() - start
      const next = remaining - elapsed
      if (next <= 0) {
        clearInterval(timer)
        setCountdownElapsed(true)
        setTimeLeft(0)
      } else {
        setTimeLeft(next)
      }
    }, 100)

    return () => clearInterval(timer)
  }, [toast.duration, toast.persist, toast.leaving, toast.type, paused, timeLeft])

  // Remove from queue after the exit animation completes
  const handleExitComplete = useCallback(() => {
    if (toast.leaving || countdownElapsed) {
      removeToast(toast.id)
    }
  }, [toast.id, toast.leaving, countdownElapsed, removeToast])

  // Auto-dismiss when the countdown reaches zero
  useEffect(() => {
    if (countdownElapsed) {
      dismiss(toast.id)
    }
  }, [countdownElapsed, dismiss, toast.id])

  const handleClose = useCallback(() => {
    dismiss(toast.id)
  }, [dismiss, toast.id])

  const handleAction = useCallback(
    (action: ToastAction) => {
      action.onClick?.()
      if (action.dismissOnClick !== false) {
        dismiss(toast.id)
      }
    },
    [dismiss, toast.id]
  )

  const progress = clampProgress(toast.progress)
  const countdownPercent = toast.duration > 0 ? Math.max(0, (timeLeft / toast.duration) * 100) : 100
  const isTimed = toast.type !== 'progress' && !toast.persist && toast.duration > 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onAnimationComplete={handleExitComplete}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        'pointer-events-auto relative w-80 overflow-hidden rounded-lg border border-border/50 bg-card shadow-lg',
        'border-l-2',
        styles.accent
      )}
      role="status"
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
    >
      {/* Content */}
      <div className="flex items-start gap-3 px-3.5 py-3">
        {/* Icon */}
        <div className="mt-0.5 flex-shrink-0">
          <Icon
            className={cn('h-5 w-5', styles.iconColor, toast.type === 'progress' && 'animate-spin')}
          />
        </div>

        {/* Text */}
        <div className="min-w-0 flex-1">
          {toast.title && (
            <p className="text-xs font-semibold text-foreground">{toast.title}</p>
          )}
          <p
            className={cn(
              'text-xs text-foreground',
              toast.title && 'mt-0.5',
              !toast.title && 'text-sm'
            )}
          >
            {toast.message}
          </p>
          {toast.description && (
            <p className="mt-0.5 text-[11px] text-muted-foreground/80">{toast.description}</p>
          )}

          {/* Action buttons */}
          {toast.actions && toast.actions.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {toast.actions.map((action, i) => (
                <ActionButton
                  key={`${action.label}-${i}`}
                  action={action}
                  onTrigger={handleAction}
                />
              ))}
            </div>
          )}
        </div>

        {/* Close */}
        <button
          onClick={handleClose}
          className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded text-muted-foreground/50 transition-colors hover:text-foreground hover:bg-secondary/80"
          aria-label="Dismiss notification"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      {/* Auto-dismiss countdown bar (timed toasts) */}
      {isTimed && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-secondary/50">
          <div
            className={cn('h-full', styles.progressColor)}
            style={{ width: `${countdownPercent}%` }}
          />
        </div>
      )}

      {/* Progress indicator (progress toasts) */}
      {toast.type === 'progress' && (
        <div className="px-3.5 pb-3">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground/70">
            <span>{progress}%</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-secondary/50">
            <div
              className={cn('h-full rounded-full', styles.progressColor)}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </motion.div>
  )
}


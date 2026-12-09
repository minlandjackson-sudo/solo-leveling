/**
 * SOLO LEVELING - Toast Viewport Component
 *
 * Fixed-position container that renders the active toast stack.
 * Supports all six viewport positions and anchors the stack
 * relative to the configured corner.
 *
 * The viewport subscribes to the toast store and renders each
 * toast via <ToastCard /> with enter/exit animations.
 */

import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useToastStore, selectActiveToasts } from './toast-store'
import { ToastCard } from './ToastCard'
import type { ToastPosition } from '@/types/notification'

// -----------------------------------------------------------------------------
// Position classes
// -----------------------------------------------------------------------------

const POSITION_CLASSES: Record<ToastPosition, string> = {
  'top-right': 'top-4 right-4 items-end',
  'top-left': 'top-4 left-4 items-start',
  'bottom-right': 'bottom-4 right-4 items-end',
  'bottom-left': 'bottom-4 left-4 items-start',
  'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center'
}

/** Direction each position slides from */
const SLIDE_FROM: Record<ToastPosition, { x: number }> = {
  'top-right': { x: 20 },
  'top-left': { x: -20 },
  'bottom-right': { x: 20 },
  'bottom-left': { x: -20 },
  'top-center': { x: 0 },
  'bottom-center': { x: 0 }
}

/**
 * Fixed-position viewport hosting the toast stack.
 * Render once at the app root (e.g. in App.tsx).
 */
export function ToastViewport() {
  const position = useToastStore((s) => s.position)
  const toasts = useToastStore(selectActiveToasts)

  const slide = SLIDE_FROM[position]

  return (
    <div
      className={cn(
        'pointer-events-none fixed z-[90] flex flex-col gap-2 p-4',
        POSITION_CLASSES[position]
      )}
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, x: slide.x, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: slide.x, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex flex-col"
          >
            <ToastCard toast={toast} />
          </motion.div>
        ))}
</AnimatePresence>
    </div>
  )
}


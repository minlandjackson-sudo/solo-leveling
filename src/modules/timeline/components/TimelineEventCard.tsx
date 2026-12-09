/**
 * SOLO LEVELING - TimelineEventCard Component
 *
 * Displays a single timeline event with icon, timestamp, title, and description.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import type { TimelineEvent } from '../types'
import { TIMELINE_CATEGORY_MAP } from '../constants'

export interface TimelineEventCardProps {
  /** The timeline event to display */
  event: TimelineEvent
  /** Additional class names */
  className?: string
}

/**
 * Card component for a single timeline event.
 */
export const TimelineEventCard: FC<TimelineEventCardProps> = ({
  event,
  className
}) => {
  const category = TIMELINE_CATEGORY_MAP[event.type]
  const iconName = event.icon ?? category?.icon ?? 'Circle'
  const color = event.color ?? category?.color ?? '0 0% 65%'
  const timestamp = new Date(event.timestamp)

  const formattedDate = timestamp.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
  const formattedTime = timestamp.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div
      className={cn(
        'relative flex gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/50',
        className
      )}
    >
      {/* Icon */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: `hsl(${color} / 0.15)` }}
      >
        <EventIcon name={iconName} color={color} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
            style={{
              color: `hsl(${color})`,
              backgroundColor: `hsl(${color} / 0.1)`,
              border: `1px solid hsl(${color} / 0.2)`
            }}
          >
            {category?.name ?? event.type}
          </span>
          <span className="text-xs text-muted-foreground">
            {formattedDate} at {formattedTime}
          </span>
        </div>
        <h3 className="mt-1 text-sm font-semibold text-foreground">{event.title}</h3>
        {event.description && (
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{event.description}</p>
        )}
        {event.metadata && Object.keys(event.metadata).length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.entries(event.metadata).slice(0, 4).map(([key, value]) => (
              <span
                key={key}
                className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground"
              >
                {key}: {String(value)}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Icon Helper
// -----------------------------------------------------------------------------

import {
  Trophy,
  Crown,
  Zap,
  Target,
  FolderKanban,
  Repeat,
  BookOpen,
  ScrollText,
  Image,
  Star,
  Circle
} from 'lucide-react'

const ICON_MAP: Record<string, typeof Trophy> = {
  Trophy,
  Crown,
  Zap,
  Target,
  FolderKanban,
  Repeat,
  BookOpen,
  ScrollText,
  Image,
  Star,
  Circle
}

function EventIcon({ name, color }: { name: string; color: string }) {
  const IconComponent = ICON_MAP[name] ?? Circle
  return <IconComponent className="h-5 w-5" style={{ color: `hsl(${color})` }} />
}

/**
 * SOLO LEVELING - Top Bar Breadcrumbs Component
 *
 * Displays the current page location as a breadcrumb trail.
 * Each segment can be clicked to navigate to that level.
 */

import { ChevronRight, Home } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface BreadcrumbItem {
  /** Display label */
  label: string
  /** Optional href for navigation */
  href?: string
  /** Whether this is the current/last item */
  isCurrent?: boolean
}

interface TopBarBreadcrumbsProps {
  /** Breadcrumb trail items (ordered from root to current) */
  items: BreadcrumbItem[]
  /** Callback when a breadcrumb is clicked */
  onNavigate?: (item: BreadcrumbItem) => void
}

export function TopBarBreadcrumbs({ items, onNavigate }: TopBarBreadcrumbsProps) {
  if (items.length === 0) return null

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      {/* Home icon */}
      <button
        onClick={() => onNavigate?.(items[0])}
        className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground/60 hover:text-foreground hover:bg-secondary/80 transition-colors duration-200"
        aria-label="Home"
      >
        <Home className="h-3.5 w-3.5" />
      </button>

      {items.map((item, index) => (
        <div key={`${item.label}-${index}`} className="flex items-center gap-1">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30" />
          <button
            onClick={() => onNavigate?.(item)}
            className={cn(
              'rounded px-1.5 py-0.5 text-xs font-medium transition-colors duration-200',
              item.isCurrent
                ? 'text-foreground cursor-default'
                : 'text-muted-foreground/70 hover:text-foreground hover:bg-secondary/80'
            )}
            aria-current={item.isCurrent ? 'page' : undefined}
            disabled={item.isCurrent}
          >
            {item.label}
          </button>
        </div>
      ))}
    </nav>
  )
}
/**
 * SOLO LEVELING - CollectionEmptyState Component
 * Empty-state placeholder for the collection grid.
 */
import type { FC } from 'react'
import { PackageSearch } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface CollectionEmptyStateProps {
  isFiltering?: boolean
  resetLabel?: string
  onReset?: () => void
  className?: string
}

export const CollectionEmptyState: FC<CollectionEmptyStateProps> = ({
  isFiltering = false,
  resetLabel = 'Clear filters',
  onReset,
  className
}) => {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/40 px-6 py-16 text-center', className)}>
      <PackageSearch className="h-10 w-10 text-muted-foreground/40" />
      <h3 className="mt-4 text-sm font-semibold text-foreground">
        {isFiltering ? 'No matching items' : 'No collections yet'}
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
        {isFiltering
          ? 'Try adjusting your search query or clearing some filters.'
          : 'Register collection items via the inventory service to populate this view.'}
      </p>
      {isFiltering && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary/60"
        >
          {resetLabel}
        </button>
      )}
    </div>
  )
}
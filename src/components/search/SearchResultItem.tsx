/**
 * SOLO LEVELING - Search Result Item Component
 *
 * Renders a single search result with highlighted match positions,
 * category badge, keyboard focus indicator, and optional shortcut hint.
 */

import { memo } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import type { SearchResult, SearchMatch } from '@/types/search'

// -----------------------------------------------------------------------------
// Highlight Text
// -----------------------------------------------------------------------------

/**
 * Renders text with highlighted match segments.
 * Splits the text at match boundaries and wraps matched segments in <mark>.
 */
function HighlightedText({
  text,
  matches,
  field
}: {
  text: string
  matches?: SearchMatch[]
  field: string
}) {
  if (!matches || matches.length === 0) {
    return <>{text}</>
  }

  const fieldMatches = matches.filter((m) => m.field === field)
  if (fieldMatches.length === 0) {
    return <>{text}</>
  }

  // Build segments by splitting at match boundaries
  const segments: Array<{ text: string; highlighted: boolean }> = []
  let lastEnd = 0

  // Sort matches by start position
  const sorted = [...fieldMatches].sort((a, b) => a.start - b.start)

  for (const match of sorted) {
    if (match.start < lastEnd) continue // Skip overlapping matches

    // Add non-highlighted text before this match
    if (match.start > lastEnd) {
      segments.push({
        text: text.slice(lastEnd, match.start),
        highlighted: false
      })
    }

    // Add the highlighted match
    segments.push({
      text: text.slice(match.start, match.end),
      highlighted: true
    })

    lastEnd = match.end
  }

  // Add remaining text after the last match
  if (lastEnd < text.length) {
    segments.push({
      text: text.slice(lastEnd),
      highlighted: false
    })
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={index}
            className="rounded-sm bg-primary/20 px-0.5 text-primary"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        )
      )}
    </>
  )
}

// -----------------------------------------------------------------------------
// Search Result Item
// -----------------------------------------------------------------------------

interface SearchResultItemProps {
  /** The search result to render */
  result: SearchResult
  /** Whether this item is currently focused (keyboard navigation) */
  isFocused?: boolean
  /** Callback when the item is selected */
  onSelect?: (result: SearchResult) => void
  /** Callback when the item is hovered */
  onHover?: (result: SearchResult) => void
}

export const SearchResultItem = memo(function SearchResultItem({
  result,
  isFocused = false,
  onSelect,
  onHover
}: SearchResultItemProps) {
  return (
    <motion.button
      type="button"
      role="option"
      aria-selected={isFocused}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      onClick={() => onSelect?.(result)}
      onMouseEnter={() => onHover?.(result)}
      className={cn(
        'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left',
        'transition-colors duration-150',
        isFocused
          ? 'bg-accent/60 text-accent-foreground'
          : 'text-foreground hover:bg-accent/40'
      )}
    >
      {/* Icon */}
      {result.icon && (
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-secondary/60 text-muted-foreground">
          <span className="text-sm">{result.icon}</span>
        </span>
      )}

      {/* Text content */}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">
          <HighlightedText text={result.title} matches={result.matches} field="title" />
        </span>
        {result.description && (
          <span className="block truncate text-xs text-muted-foreground/70">
            <HighlightedText
              text={result.description}
              matches={result.matches}
              field="description"
            />
          </span>
        )}
      </span>

      {/* Category badge */}
      <span className="flex-shrink-0 rounded-full border border-border/40 bg-secondary/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/60">
        {result.category}
      </span>

      {/* Shortcut hint */}
      {result.shortcut && (
        <kbd className="flex-shrink-0 rounded border border-border/30 bg-secondary/50 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground/50">
          {result.shortcut}
        </kbd>
      )}
    </motion.button>
  )
})
/**
 * SOLO LEVELING - Search Category Filter Component
 *
 * Horizontal chip row for filtering search results by category.
 * Shows "All" plus any categories present in the current results.
 */

import { cn } from '@/utils/cn'
import type { SearchCategory, SearchCategoryId } from '@/types/search'

interface SearchCategoryFilterProps {
  /** Available categories to display */
  categories: SearchCategory[]
  /** Currently selected category (null = 'all') */
  selectedCategory: SearchCategoryId | null
  /** Callback when a category is selected */
  onSelect: (category: SearchCategoryId | null) => void
}

export function SearchCategoryFilter({
  categories,
  selectedCategory,
  onSelect
}: SearchCategoryFilterProps) {
  if (categories.length === 0) return null

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border/30 px-4 py-2">
      {categories.map((category) => {
        const isActive =
          category.id === 'all'
            ? selectedCategory === null
            : selectedCategory === category.id

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id === 'all' ? null : category.id)}
            className={cn(
              'flex flex-shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
              'transition-colors duration-150',
              isActive
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border/40 bg-secondary/40 text-muted-foreground/70 hover:bg-secondary/70 hover:text-foreground'
            )}
            aria-pressed={isActive}
          >
            {category.icon && <span className="text-xs">{category.icon}</span>}
            {category.label}
          </button>
        )
      })}
    </div>
  )
}
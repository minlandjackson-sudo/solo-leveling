/**
 * SOLO LEVELING - Sidebar Navigation Item Component
 *
 * A single navigation item with icon, label, active indicator,
 * badge support, and favorite toggle. Supports both link and
 * button behaviors with smooth animations.
 */

import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'
import type { SidebarItem as SidebarItemType } from '@/types/sidebar'

interface SidebarItemProps {
  /** The item data to render */
  item: SidebarItemType
  /** Callback when the item is clicked */
  onClick?: (item: SidebarItemType) => void
  /** Whether to show the label text (false when collapsed) */
  showLabel?: boolean
  /** Whether this item is a child of a nested group */
  isChild?: boolean
  /** Depth level for nested items (affects indentation) */
  depth?: number
}

export function SidebarItem({
  item,
  onClick,
  showLabel = true,
  isChild = false,
  depth = 0
}: SidebarItemProps) {
  const {
    collapsed,
    activeItemId,
    setActiveItem,
    toggleFavorite,
    isFavorite,
    addRecentItem
  } = useSidebarStore()

  const isActive = activeItemId === item.id || item.isActive
  const favorite = isFavorite(item.id)
  const Icon = item.icon

  const handleClick = useCallback(() => {
    if (item.disabled) return

    setActiveItem(item.id)
    addRecentItem(item.id)

    if (item.href) {
      // Navigation will be handled by the router later
      console.log(`[Sidebar] Navigate to: ${item.href}`)
    }

    onClick?.(item)
  }, [item, setActiveItem, addRecentItem, onClick])

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleFavorite(item.id)
  }

  return (
    <motion.button
      onClick={handleClick}
      disabled={item.disabled}
      className={cn(
        'group relative flex w-full items-center rounded-lg text-sm font-medium',
        'transition-all duration-200 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        item.disabled && 'cursor-not-allowed opacity-40',
        !item.disabled && 'cursor-pointer',
        // Active state
        isActive
          ? 'bg-primary/15 text-primary'
          : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground',
        // Padding based on depth and collapsed state
        collapsed
          ? 'justify-center p-3'
          : cn(
              isChild ? 'py-2' : 'py-2.5',
              depth > 0 ? `pl-${10 + depth * 4}` : 'pl-3',
              'pr-3'
            ),
        // Child item styling
        isChild && !isActive && 'text-muted-foreground/80'
      )}
      whileTap={{ scale: 0.97 }}
      title={item.label}
      aria-current={isActive ? 'page' : undefined}
    >
      {/* Active Indicator Bar */}
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          className={cn(
            'absolute left-0 top-1/2 -translate-y-1/2',
            'h-5 w-0.5 rounded-r-full bg-primary'
          )}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}

      {/* Icon */}
      <div className="relative flex-shrink-0">
        <Icon
          className={cn(
            'h-5 w-5 transition-colors duration-200',
            isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
          )}
        />
        {/* Favorite indicator dot */}
        {favorite && collapsed && (
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-yellow-500" />
        )}
      </div>

      {/* Label (hidden when collapsed) */}
      {showLabel && !collapsed && (
        <span className="ml-3 flex-1 truncate text-left">{item.label}</span>
      )}

      {/* Badge */}
      {showLabel && !collapsed && item.badge !== undefined && (
        <span
          className={cn(
            'ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold',
            isActive
              ? 'bg-primary/20 text-primary'
              : 'bg-secondary text-muted-foreground'
          )}
        >
          {item.badge}
        </span>
      )}

      {/* Favorite star button (visible on hover) */}
      {showLabel && !collapsed && !isChild && (
        <motion.button
          onClick={handleFavoriteClick}
          className={cn(
            'ml-1.5 flex h-6 w-6 items-center justify-center rounded-md',
            'opacity-0 group-hover:opacity-100',
            'hover:bg-secondary',
            'transition-all duration-200'
          )}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star
            className={cn(
              'h-3.5 w-3.5 transition-colors duration-200',
              favorite
                ? 'fill-yellow-500 text-yellow-500'
                : 'text-muted-foreground hover:text-yellow-500'
            )}
          />
        </motion.button>
      )}

      {/* Shortcut hint */}
      {showLabel && !collapsed && item.shortcut && !isActive && (
        <kbd
          className={cn(
            'ml-2 hidden rounded border border-border/50 px-1.5 py-0.5',
            'text-[10px] font-medium text-muted-foreground/60',
            'group-hover:inline-block'
          )}
        >
          {item.shortcut}
        </kbd>
      )}
    </motion.button>
  )
}
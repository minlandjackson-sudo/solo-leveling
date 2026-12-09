/**
 * SOLO LEVELING - Sidebar Nested Navigation Component
 *
 * A collapsible nested navigation group that can expand/collapse
 * to reveal child items. Supports smooth animations via framer-motion.
 */

import { useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'
import { SidebarItem } from './SidebarItem'
import type { SidebarItem as SidebarItemType } from '@/types/sidebar'

interface SidebarNestedProps {
  /** The parent item that contains children */
  item: SidebarItemType
  /** Callback when any item is clicked */
  onItemClick?: (item: SidebarItemType) => void
}

export function SidebarNested({ item, onItemClick }: SidebarNestedProps) {
  const { collapsed, expandedGroups, toggleGroup, setGroupExpanded } =
    useSidebarStore()

  const isExpanded = expandedGroups[item.id] ?? false
  const hasChildren = item.children && item.children.length > 0
  const Icon = item.icon

  const handleToggle = useCallback(() => {
    toggleGroup(item.id)
  }, [item.id, toggleGroup])

  // Auto-expand when an item becomes active
  const hasActiveChild = item.children?.some(
    (child) => child.id === useSidebarStore.getState().activeItemId
  )

  // Auto-expand if a child is active
  if (hasActiveChild && !isExpanded) {
    setGroupExpanded(item.id, true)
  }

  return (
    <div className="select-none">
      {/* Parent toggle button */}
      <button
        onClick={handleToggle}
        disabled={!hasChildren}
        className={cn(
          'group relative flex w-full items-center rounded-lg text-sm font-medium',
          'transition-all duration-200 ease-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          !hasChildren && 'cursor-default',
          collapsed
            ? 'justify-center p-3'
            : 'py-2.5 pl-3 pr-3',
          'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
        )}
        title={collapsed ? item.label : undefined}
      >
        {/* Icon */}
        <Icon
          className={cn(
            'h-5 w-5 flex-shrink-0 transition-colors duration-200',
            'text-muted-foreground group-hover:text-foreground'
          )}
        />

        {/* Label */}
        {!collapsed && (
          <span className="ml-3 flex-1 truncate text-left">{item.label}</span>
        )}

        {/* Chevron */}
        {!collapsed && hasChildren && (
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="ml-2"
          >
            <ChevronDown className="h-4 w-4 text-muted-foreground/60" />
          </motion.div>
        )}
      </button>

      {/* Nested children */}
      {!collapsed && hasChildren && (
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                duration: 0.2,
                ease: 'easeInOut'
              }}
              className="overflow-hidden"
            >
              <div className="ml-2 mt-0.5 space-y-0.5 border-l border-border/50 pl-2">
                {item.children!.map((child) => (
                  <SidebarItem
                    key={child.id}
                    item={child}
                    onClick={onItemClick}
                    isChild
                    depth={1}
                    showLabel={!collapsed}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}
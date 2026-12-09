/**
 * SOLO LEVELING - Sidebar Recently Opened Section
 *
 * Displays a list of recently opened navigation items for quick access.
 * Only visible when the sidebar is expanded and there are recent items.
 */

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Trash2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'
import { SidebarItem } from './SidebarItem'
import type { SidebarItem as SidebarItemType } from '@/types/sidebar'

interface SidebarRecentProps {
  /** All available navigation items to find recent items from */
  items: SidebarItemType[]
  /** Callback when a recent item is clicked */
  onItemClick?: (item: SidebarItemType) => void
}

/**
 * Recursively collect all items from a nested structure.
 */
function flattenItems(items: SidebarItemType[]): SidebarItemType[] {
  const result: SidebarItemType[] = []
  for (const item of items) {
    result.push(item)
    if (item.children) {
      result.push(...flattenItems(item.children))
    }
  }
  return result
}

export function SidebarRecent({ items, onItemClick }: SidebarRecentProps) {
  const { collapsed, recentItemIds, clearRecentItems } = useSidebarStore()

  const recentItems = useMemo(() => {
    const allItems = flattenItems(items)
    const itemMap = new Map(allItems.map((item) => [item.id, item]))
    return recentItemIds
      .map((id) => itemMap.get(id))
      .filter((item): item is SidebarItemType => item !== undefined)
  }, [items, recentItemIds])

  if (recentItems.length === 0) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        {/* Section header */}
        {!collapsed && (
          <div className="flex items-center justify-between px-3 py-1.5">
            <div className="flex items-center">
              <Clock className="h-3.5 w-3.5 text-muted-foreground/70" />
              <span
                className={cn(
                  'ml-2 text-[11px] font-semibold uppercase tracking-wider',
                  'text-muted-foreground/70'
                )}
              >
                Recent
              </span>
            </div>
            <button
              onClick={clearRecentItems}
              className={cn(
                'flex h-5 w-5 items-center justify-center rounded',
                'text-muted-foreground/50 hover:text-muted-foreground',
                'hover:bg-secondary/80 transition-colors duration-200',
                'opacity-0 group-hover:opacity-100'
              )}
              aria-label="Clear recent items"
              title="Clear recent items"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}

        {/* Recent items */}
        <div className="space-y-0.5 px-2 pb-1">
          {recentItems.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              onClick={onItemClick}
              showLabel={!collapsed}
            />
          ))}
        </div>

        {/* Divider */}
        <div className="mx-3 my-1 border-t border-border/30" />
      </motion.div>
    </AnimatePresence>
  )
}
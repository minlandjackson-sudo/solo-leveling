/**
 * SOLO LEVELING - Sidebar Favorites Section
 *
 * Displays a list of favorite navigation items for quick access.
 * Only visible when the sidebar is expanded and there are favorites.
 */

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'
import { SidebarItem } from './SidebarItem'
import type { SidebarItem as SidebarItemType } from '@/types/sidebar'

interface SidebarFavoritesProps {
  /** All available navigation items to search for favorites */
  items: SidebarItemType[]
  /** Callback when a favorite item is clicked */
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

export function SidebarFavorites({
  items,
  onItemClick
}: SidebarFavoritesProps) {
  const { collapsed, favoriteIds } = useSidebarStore()

  const favoriteItems = useMemo(() => {
    const allItems = flattenItems(items)
    return allItems.filter((item) => favoriteIds.has(item.id))
  }, [items, favoriteIds])

  if (favoriteItems.length === 0) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        {/* Section title */}
        {!collapsed && (
          <div className="flex items-center px-3 py-1.5">
            <Star className="h-3.5 w-3.5 text-yellow-500" />
            <span
              className={cn(
                'ml-2 text-[11px] font-semibold uppercase tracking-wider',
                'text-yellow-500/80'
              )}
            >
              Favorites
            </span>
            <span className="ml-2 text-[10px] text-muted-foreground/50">
              {favoriteItems.length}
            </span>
          </div>
        )}

        {/* Favorite items */}
        <div className="space-y-0.5 px-2 pb-1">
          {favoriteItems.map((item) => (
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
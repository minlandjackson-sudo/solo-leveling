/**
 * SOLO LEVELING - Main Sidebar Component
 *
 * The primary navigation sidebar for the application.
 * Features:
 * - Collapsible with smooth animation
 * - Search functionality
 * - Favorites section
 * - Recently opened items
 * - Nested navigation groups
 * - Settings and profile shortcuts
 * - Active page indicator
 *
 * Usage:
 * ```tsx
 * <Sidebar
 *   sections={[
 *     {
 *       id: 'main',
 *       title: 'Main',
 *       items: [
 *         { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/' }
 *       ]
 *     }
 *   ]}
 * />
 * ```
 */

import { useCallback, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'
import { SidebarSearch } from './SidebarSearch'
import { SidebarItem } from './SidebarItem'
import { SidebarNested } from './SidebarNested'
import { SidebarFavorites } from './SidebarFavorites'
import { SidebarRecent } from './SidebarRecent'
import { SidebarFooter } from './SidebarFooter'
import type { SidebarSection, SidebarItem as SidebarItemType } from '@/types/sidebar'
import { DEFAULT_SIDEBAR_CONFIG } from '@/types/sidebar'

interface SidebarProps {
  /** Navigation sections to display in the sidebar */
  sections: SidebarSection[]
  /** Callback when any navigation item is clicked */
  onItemClick?: (item: SidebarItemType) => void
  /** Callback when settings is clicked */
  onSettingsClick?: () => void
  /** Callback when profile is clicked */
  onProfileClick?: () => void
  /** Callback when logout is clicked */
  onLogoutClick?: () => void
  /** User display name for the profile section */
  userName?: string
  /** User avatar URL for the profile section */
  userAvatar?: string
  /** Additional CSS classes */
  className?: string
  /** Sidebar width when expanded (default: 280) */
  expandedWidth?: number
  /** Sidebar width when collapsed (default: 64) */
  collapsedWidth?: number
  /** Whether to show the search bar */
  showSearch?: boolean
  /** Whether to show the favorites section */
  showFavorites?: boolean
  /** Whether to show the recent items section */
  showRecent?: boolean
  /** App logo/icon to show at the top */
  logo?: React.ReactNode
  /** App name to show next to the logo */
  appName?: string
}

export function Sidebar({
  sections,
  onItemClick,
  onSettingsClick,
  onProfileClick,
  onLogoutClick,
  userName,
  userAvatar,
  className,
  expandedWidth = DEFAULT_SIDEBAR_CONFIG.expandedWidth ?? 280,
  collapsedWidth = DEFAULT_SIDEBAR_CONFIG.collapsedWidth ?? 64,
  showSearch = DEFAULT_SIDEBAR_CONFIG.enableSearch ?? true,
  showFavorites = DEFAULT_SIDEBAR_CONFIG.showFavorites ?? true,
  showRecent = DEFAULT_SIDEBAR_CONFIG.showRecent ?? true,
  logo,
  appName
}: SidebarProps) {
  const { collapsed, searchQuery } = useSidebarStore()
  const sidebarRef = useRef<HTMLDivElement>(null)

  // Flatten all items for search filtering
  const allItems = useMemo(() => {
    const flatten = (items: SidebarItemType[]): SidebarItemType[] => {
      const result: SidebarItemType[] = []
      for (const item of items) {
        result.push(item)
        if (item.children) {
          result.push(...flatten(item.children))
        }
      }
      return result
    }
    return sections.flatMap((section) => flatten(section.items))
  }, [sections])

  // Filter items based on search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return sections

    const query = searchQuery.toLowerCase().trim()

    const filterItems = (items: SidebarItemType[]): SidebarItemType[] => {
      return items.reduce<SidebarItemType[]>((acc, item) => {
        const matchesLabel = item.label.toLowerCase().includes(query)
        const hasMatchingChildren = item.children
          ? filterItems(item.children).length > 0
          : false

        if (matchesLabel || hasMatchingChildren) {
          acc.push({
            ...item,
            isActive: matchesLabel,
            children: hasMatchingChildren ? filterItems(item.children ?? []) : item.children
          })
        }
        return acc
      }, [])
    }

    return sections
      .map((section) => ({
        ...section,
        items: filterItems(section.items)
      }))
      .filter((section) => section.items.length > 0)
  }, [sections, searchQuery])

  // Handle item click
  const handleItemClick = useCallback(
    (item: SidebarItemType) => {
      onItemClick?.(item)
    },
    [onItemClick]
  )

  // Render a single item (could be a regular item or a nested group)
  const renderItem = useCallback(
    (item: SidebarItemType) => {
      if (item.children && item.children.length > 0) {
        return (
          <SidebarNested
            key={item.id}
            item={item}
            onItemClick={handleItemClick}
          />
        )
      }
      return (
        <SidebarItem
          key={item.id}
          item={item}
          onClick={handleItemClick}
          showLabel={!collapsed}
        />
      )
    },
    [collapsed, handleItemClick]
  )

  const hasSearchResults = filteredSections.length > 0

  return (
    <motion.aside
      ref={sidebarRef}
      className={cn(
        'relative flex flex-col overflow-hidden bg-background',
        'border-r border-border/30',
        'z-50',
        className
      )}
      animate={{
        width: collapsed ? collapsedWidth : expandedWidth
      }}
      transition={{
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1]
      }}
      aria-label="Main navigation"
    >
      {/* Logo / App Name */}
      <div
        className={cn(
          'flex items-center border-b border-border/30',
          collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-4 py-4'
        )}
      >
        {logo ? (
          <div className="flex-shrink-0">{logo}</div>
        ) : (
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/20">
            <span className="text-lg font-bold text-primary">SL</span>
          </div>
        )}
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="truncate text-sm font-semibold text-foreground"
          >
            {appName ?? 'SOLO LEVELING'}
          </motion.span>
        )}
      </div>

      {/* Search */}
      {showSearch && <SidebarSearch />}

      {/* Navigation content (scrollable) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {/* Favorites section */}
        {showFavorites && (
          <SidebarFavorites
            items={allItems}
            onItemClick={handleItemClick}
          />
        )}

        {/* Recent items section */}
        {showRecent && (
          <SidebarRecent
            items={allItems}
            onItemClick={handleItemClick}
          />
        )}

        {/* Navigation sections */}
        <AnimatePresence mode="wait">
          {searchQuery.trim() && !hasSearchResults ? (
            <motion.div
              key="no-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center px-4 py-8 text-center"
            >
              <p className="text-sm text-muted-foreground">No results found</p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                Try a different search term
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="nav-sections"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pb-2"
            >
              {filteredSections.map((section) => (
                <div key={section.id} className="mb-1">
                  {/* Section title */}
                  {!collapsed && section.title && (
                    <div className="px-3 py-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                        {section.title}
                      </span>
                    </div>
                  )}

                  {/* Section items */}
                  <div className="space-y-0.5 px-2">
                    {section.items.map(renderItem)}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer with settings, profile, collapse */}
      <SidebarFooter
        onSettingsClick={onSettingsClick}
        onProfileClick={onProfileClick}
        onLogoutClick={onLogoutClick}
        userName={userName}
        userAvatar={userAvatar}
      />
    </motion.aside>
  )
}
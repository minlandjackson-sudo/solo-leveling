/**
 * SOLO LEVELING - Sidebar Navigation Types
 *
 * This file defines the type system for the sidebar navigation structure.
 * It provides a flexible and extensible way to define navigation items,
 * sections, and their behavior.
 */

import type { ComponentType } from 'react'

/**
 * Represents a single navigation item in the sidebar.
 * Items can be standalone links or group headers with children.
 */
export interface SidebarItem {
  /** Unique identifier for the item */
  id: string
  /** Display label shown in the sidebar */
  label: string
  /** Icon component (Lucide or any React component with className prop) */
  icon: ComponentType<{ className?: string }>
  /** Optional route path for navigation */
  href?: string
  /** Nested child items for grouped navigation */
  children?: SidebarItem[]
  /** Whether this item is currently active */
  isActive?: boolean
  /** Whether this item is marked as a favorite */
  isFavorite?: boolean
  /** Optional badge text or number shown next to the label */
  badge?: string | number
  /** Keyboard shortcut hint shown on hover */
  shortcut?: string
  /** Whether this item is disabled */
  disabled?: boolean
}

/**
 * Represents a section/group of navigation items in the sidebar.
 * Sections can have an optional title and a list of items.
 */
export interface SidebarSection {
  /** Unique identifier for the section */
  id: string
  /** Optional section title displayed as a header */
  title?: string
  /** List of navigation items in this section */
  items: SidebarItem[]
}

/**
 * Configuration for the sidebar appearance and behavior.
 */
export interface SidebarConfig {
  /** Initial collapsed state */
  defaultCollapsed?: boolean
  /** Width of the expanded sidebar in pixels */
  expandedWidth?: number
  /** Width of the collapsed sidebar in pixels */
  collapsedWidth?: number
  /** Whether to show section titles */
  showSectionTitles?: boolean
  /** Whether to enable search functionality */
  enableSearch?: boolean
  /** Whether to show recent items */
  showRecent?: boolean
  /** Maximum number of recent items to show */
  maxRecentItems?: number
  /** Whether to show favorites section */
  showFavorites?: boolean
}

/**
 * Default sidebar configuration values.
 */
export const DEFAULT_SIDEBAR_CONFIG: SidebarConfig = {
  defaultCollapsed: false,
  expandedWidth: 280,
  collapsedWidth: 64,
  showSectionTitles: true,
  enableSearch: true,
  showRecent: true,
  maxRecentItems: 5,
  showFavorites: true
}
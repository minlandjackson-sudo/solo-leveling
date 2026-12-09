import type React from 'react'

/**
 * SOLO LEVELING - Window Layout Types
 *
 * Type definitions for the window layout system, including
 * window state, display info, layout configuration, and
 * responsive breakpoint definitions.
 */

// -----------------------------------------------------------------------------
// Window State Types
// -----------------------------------------------------------------------------

/** Window state as returned from the main process */
export interface WindowState {
  isMaximized: boolean
  isFullscreen: boolean
  isMinimized: boolean
  isNormal: boolean
  size: [number, number]
  position: [number, number]
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
}

/** Window state change event payload */
export interface WindowStateChangeEvent {
  isMaximized: boolean
  isFullscreen: boolean
  isMinimized: boolean
}

/** Display/monitor information */
export interface DisplayInfo {
  id: number
  bounds: { x: number; y: number; width: number; height: number }
  workArea: { x: number; y: number; width: number; height: number }
  size: { width: number; height: number }
  isPrimary: boolean
  scaleFactor: number
}

// -----------------------------------------------------------------------------
// Layout Types
// -----------------------------------------------------------------------------

/** Responsive breakpoint definitions */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

/** Breakpoint values in pixels */
export const BREAKPOINTS: Record<Breakpoint, number> = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
}

/** Layout direction */
export type LayoutDirection = 'horizontal' | 'vertical'

/** Panel resize handle position */
export type ResizeHandlePosition = 'left' | 'right' | 'top' | 'bottom'

/** Layout region identifiers */
export type LayoutRegion = 'header' | 'sidebar' | 'main' | 'footer' | 'aside'

/** Layout configuration for the app shell */
export interface LayoutConfig {
  /** Whether the sidebar is visible */
  sidebarVisible: boolean
  /** Sidebar width in pixels */
  sidebarWidth: number
  /** Minimum sidebar width */
  sidebarMinWidth: number
  /** Maximum sidebar width */
  sidebarMaxWidth: number
  /** Whether the header is visible */
  headerVisible: boolean
  /** Header height in pixels */
  headerHeight: number
  /** Whether the footer is visible */
  footerVisible: boolean
  /** Footer height in pixels */
  footerHeight: number
  /** Whether the aside panel is visible */
  asideVisible: boolean
  /** Aside width in pixels */
  asideWidth: number
  /** Minimum aside width */
  asideMinWidth: number
  /** Maximum aside width */
  asideMaxWidth: number
  /** Spacing/gap between regions in pixels */
  gap: number
  /** Padding around the layout in pixels */
  padding: number
}

/** Default layout configuration */
export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  sidebarVisible: true,
  sidebarWidth: 280,
  sidebarMinWidth: 200,
  sidebarMaxWidth: 480,
  headerVisible: true,
  headerHeight: 56,
  footerVisible: false,
  footerHeight: 40,
  asideVisible: false,
  asideWidth: 320,
  asideMinWidth: 240,
  asideMaxWidth: 480,
  gap: 0,
  padding: 0
}

// -----------------------------------------------------------------------------
// Component Props Types
// -----------------------------------------------------------------------------

/** Props for the WindowFrame component */
export interface WindowFrameProps {
  children: React.ReactNode
  /** Whether to show the custom title bar */
  showTitleBar?: boolean
  /** Title text for the title bar */
  title?: string
  /** Custom class names */
  className?: string
}

/** Props for the WindowControls component */
export interface WindowControlsProps {
  /** Whether to show minimize button */
  showMinimize?: boolean
  /** Whether to show maximize button */
  showMaximize?: boolean
  /** Whether to show close button */
  showClose?: boolean
  /** Custom class names */
  className?: string
}

/** Props for the AppLayout component */
export interface AppLayoutProps {
  children: React.ReactNode
  /** Sidebar content */
  sidebar?: React.ReactNode
  /** Header content */
  header?: React.ReactNode
  /** Footer content */
  footer?: React.ReactNode
  /** Aside content */
  aside?: React.ReactNode
  /** Layout configuration overrides */
  config?: Partial<LayoutConfig>
  /** Custom class names for the main content area */
  className?: string
}

/** Props for the ResizablePanel component */
export interface ResizablePanelProps {
  children: React.ReactNode
  /** Initial size in pixels */
  defaultSize: number
  /** Minimum size in pixels */
  minSize?: number
  /** Maximum size in pixels */
  maxSize?: number
  /** Direction of resizing */
  direction?: 'horizontal' | 'vertical'
  /** Position of the resize handle */
  handlePosition?: 'right' | 'bottom'
  /** Whether the panel is collapsible */
  collapsible?: boolean
  /** Collapsed size in pixels */
  collapsedSize?: number
  /** Whether the panel is collapsed */
  collapsed?: boolean
  /** Callback when collapsed state changes */
  onCollapse?: (collapsed: boolean) => void
  /** Callback when size changes */
  onResize?: (size: number) => void
  /** Custom class names */
  className?: string
  /** Custom class names for the resize handle */
  handleClassName?: string
}

/** Props for the ResponsiveGrid component */
export interface ResponsiveGridProps {
  children: React.ReactNode
  /** Number of columns at each breakpoint */
  cols?: Partial<Record<Breakpoint, number>>
  /** Gap between grid items */
  gap?: number | Partial<Record<Breakpoint, number>>
  /** Minimum item width (auto-fill if set) */
  minItemWidth?: number
  /** Custom class names */
  className?: string
}
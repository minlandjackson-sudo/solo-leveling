/**
 * Ascendant - Appearance Store
 *
 * Layout choice, custom background settings and dashboard widget
 * arrangement. Persisted to localStorage. The background image itself
 * lives on disk (see electron/main/appearance) and is referenced by URL.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// -----------------------------------------------------------------------------
// Layouts
// -----------------------------------------------------------------------------

export type LayoutId = 'classic' | 'topnav' | 'rail' | 'hud'

export interface LayoutOption {
  id: LayoutId
  name: string
  description: string
}

export const LAYOUT_OPTIONS: LayoutOption[] = [
  { id: 'classic', name: 'Classic', description: 'Full sidebar with sections and labels' },
  { id: 'topnav', name: 'Top Nav', description: 'Horizontal navigation, full-width content' },
  { id: 'rail', name: 'Compact Rail', description: 'Slim icon rail for maximum space' },
  { id: 'hud', name: 'HUD', description: 'Command center with a status strip and dock' }
]

// -----------------------------------------------------------------------------
// Background
// -----------------------------------------------------------------------------

/** CSS mix-blend-mode values offered for the background image */
export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'soft-light'
  | 'luminosity'
  | 'color'

export const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'soft-light', label: 'Soft light' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'screen', label: 'Screen' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'luminosity', label: 'Luminosity (tinted)' },
  { value: 'color', label: 'Color' }
]

export interface BackgroundSettings {
  /** URL of the imported image (ascendant-media://…), null for none */
  imageUrl: string | null
  /** Original file name, for display */
  imageName: string | null
  /** Image opacity, 0–100 */
  opacity: number
  /** Blur in pixels, 0–20 */
  blur: number
  /** Image contrast, 50–150 (%) */
  contrast: number
  /** Image saturation, 0–150 (%) */
  saturation: number
  /** How the image blends with the theme background */
  blendMode: BlendMode
  /** Show the theme-colored ambient glow */
  ambientGlow: boolean
}

export const DEFAULT_BACKGROUND: BackgroundSettings = {
  imageUrl: null,
  imageName: null,
  opacity: 35,
  blur: 0,
  contrast: 100,
  saturation: 100,
  blendMode: 'normal',
  ambientGlow: true
}

// -----------------------------------------------------------------------------
// Dashboard widgets
// -----------------------------------------------------------------------------

export type WidgetId =
  | 'today'
  | 'habits'
  | 'focus'
  | 'level'
  | 'rank'
  | 'xp'
  | 'activity'
  | 'achievements'
  | 'campaigns'
  | 'profile'
  | 'jump'

export const DEFAULT_WIDGET_ORDER: WidgetId[] = [
  'level',
  'rank',
  'xp',
  'today',
  'habits',
  'focus',
  'activity',
  'achievements',
  'campaigns',
  'profile',
  'jump'
]

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

interface AppearanceState {
  layout: LayoutId
  background: BackgroundSettings
  /** Translucent, blurred panels (looks best with a background image) */
  glass: boolean
  widgetOrder: WidgetId[]
  hiddenWidgets: WidgetId[]
}

interface AppearanceActions {
  setLayout: (layout: LayoutId) => void
  updateBackground: (patch: Partial<BackgroundSettings>) => void
  resetBackgroundAdjustments: () => void
  setGlass: (glass: boolean) => void
  moveWidget: (from: WidgetId, to: WidgetId) => void
  toggleWidget: (id: WidgetId) => void
  resetWidgets: () => void
}

/**
 * Keep only known widget ids and add any new ones at their default position,
 * so updates never lose widgets and new ones show up where they belong.
 */
function normalizeOrder(order: WidgetId[] | undefined): WidgetId[] {
  const result = (order ?? []).filter((id, i, all) => DEFAULT_WIDGET_ORDER.includes(id) && all.indexOf(id) === i)
  DEFAULT_WIDGET_ORDER.forEach((id, index) => {
    if (!result.includes(id)) result.splice(Math.min(index, result.length), 0, id)
  })
  return result
}

export const useAppearanceStore = create<AppearanceState & AppearanceActions>()(
  persist(
    (set) => ({
      layout: 'classic',
      background: DEFAULT_BACKGROUND,
      glass: false,
      widgetOrder: DEFAULT_WIDGET_ORDER,
      hiddenWidgets: [],

      setLayout: (layout) => set({ layout }),

      updateBackground: (patch) =>
        set((state) => ({ background: { ...state.background, ...patch } })),

      resetBackgroundAdjustments: () =>
        set((state) => ({
          background: {
            ...DEFAULT_BACKGROUND,
            imageUrl: state.background.imageUrl,
            imageName: state.background.imageName
          }
        })),

      setGlass: (glass) => set({ glass }),

      moveWidget: (from, to) =>
        set((state) => {
          if (from === to) return state
          const order = [...state.widgetOrder]
          const fromIndex = order.indexOf(from)
          const toIndex = order.indexOf(to)
          if (fromIndex < 0 || toIndex < 0) return state
          order.splice(fromIndex, 1)
          order.splice(toIndex, 0, from)
          return { widgetOrder: order }
        }),

      toggleWidget: (id) =>
        set((state) => ({
          hiddenWidgets: state.hiddenWidgets.includes(id)
            ? state.hiddenWidgets.filter((w) => w !== id)
            : [...state.hiddenWidgets, id]
        })),

      resetWidgets: () => set({ widgetOrder: DEFAULT_WIDGET_ORDER, hiddenWidgets: [] })
    }),
    {
      name: 'ascendant-appearance',
      version: 1,
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<AppearanceState>
        return {
          ...current,
          ...stored,
          background: { ...DEFAULT_BACKGROUND, ...stored.background },
          widgetOrder: normalizeOrder(stored.widgetOrder)
        }
      }
    }
  )
)

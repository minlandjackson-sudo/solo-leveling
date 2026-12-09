/**
 * Ascendant - Theme Store
 *
 * Zustand store for managing the application theme.
 * Uses the centralized theme definitions from config/themes.
 * Persists theme preference to localStorage.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme } from '@/types'
import { DEFAULT_THEME, getThemeDefinition, getThemeList } from '@/config/themes'
import type { ThemeDefinition } from '@/config/themes'

interface ThemeState {
  /** Current active theme ID */
  theme: Theme
  /** Current theme definition (derived) */
  definition: ThemeDefinition
  /** Whether the theme is in dark mode */
  isDark: boolean
}

interface ThemeActions {
  /** Set the current theme by ID */
  setTheme: (theme: Theme) => void
  /** Toggle to the next theme in the cycle */
  toggleTheme: () => void
  /** Get the next theme in the cycle */
  getNextTheme: () => Theme
  /** Get the next theme definition */
  getNextThemeDefinition: () => ThemeDefinition
  /** Get all available theme definitions */
  getAllThemes: () => ThemeDefinition[]
}

type ThemeStore = ThemeState & ThemeActions

const THEME_CYCLE = getThemeList().map((t) => t.id)

const initialState: ThemeState = {
  theme: DEFAULT_THEME,
  definition: getThemeDefinition(DEFAULT_THEME),
  isDark: true
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setTheme: (theme: Theme) => {
        const definition = getThemeDefinition(theme)
        const isDark = definition.isDark
        set({ theme, definition, isDark })
      },

      toggleTheme: () => {
        const { theme } = get()
        const currentIndex = THEME_CYCLE.indexOf(theme)
        const nextIndex = (currentIndex + 1) % THEME_CYCLE.length
        const nextTheme = THEME_CYCLE[nextIndex]
        const definition = getThemeDefinition(nextTheme)
        const isDark = definition.isDark
        set({ theme: nextTheme, definition, isDark })
      },

      getNextTheme: () => {
        const { theme } = get()
        const currentIndex = THEME_CYCLE.indexOf(theme)
        const nextIndex = (currentIndex + 1) % THEME_CYCLE.length
        return THEME_CYCLE[nextIndex]
      },

      getNextThemeDefinition: () => {
        const { theme } = get()
        const currentIndex = THEME_CYCLE.indexOf(theme)
        const nextIndex = (currentIndex + 1) % THEME_CYCLE.length
        return getThemeDefinition(THEME_CYCLE[nextIndex])
      },

      getAllThemes: () => {
        return getThemeList()
      }
    }),
    {
      name: 'ascendant-theme',
      version: 1,
      partialize: (state) => ({
        theme: state.theme,
        isDark: state.isDark
      }),
      // Theme ids changed in v1: map anything unknown to the default preset
      migrate: (persisted) => {
        const stored = (persisted ?? {}) as Partial<ThemeState>
        const theme = THEME_CYCLE.includes(stored.theme as Theme) ? (stored.theme as Theme) : DEFAULT_THEME
        return { theme, isDark: getThemeDefinition(theme).isDark } as ThemeStore
      },
      // Re-derive the full definition after loading from storage
      onRehydrateStorage: () => (state) => {
        if (!state) return
        const theme = THEME_CYCLE.includes(state.theme) ? state.theme : DEFAULT_THEME
        state.setTheme(theme)
      }
    }
  )
)
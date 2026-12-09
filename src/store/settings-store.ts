/**
 * SOLO LEVELING - Settings Store
 *
 * Zustand store for managing all application settings.
 * Automatically saves to localStorage on every change.
 * Structured to easily support saving to SQLite database via IPC.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Settings } from '@/types/settings'
import { DEFAULT_SETTINGS } from '@/types/settings'

interface SettingsState {
  /** Current settings */
  settings: Settings
  /** Whether settings dialog is open */
  isOpen: boolean
  /** Current active settings page */
  activePage: string
}

interface SettingsActions {
  /** Update a single setting */
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  /** Update multiple settings at once */
  updateSettings: (partial: Partial<Settings>) => void
  /** Reset all settings to defaults */
  resetSettings: () => void
  /** Reset a specific category to defaults */
  resetCategory: (category: keyof Settings) => void
  /** Open the settings dialog */
  open: () => void
  /** Close the settings dialog */
  close: () => void
  /** Toggle the settings dialog */
  toggle: () => void
  /** Set the active settings page */
  setActivePage: (page: string) => void
  /** Get a setting value */
  getSetting: <K extends keyof Settings>(key: K) => Settings[K]
}

type SettingsStore = SettingsState & SettingsActions

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      isOpen: false,
      activePage: 'general',

      updateSetting: (key, value) => {
        set((state) => ({
          settings: { ...state.settings, [key]: value }
        }))
      },

      updateSettings: (partial) => {
        set((state) => ({
          settings: { ...state.settings, ...partial }
        }))
      },

      resetSettings: () => {
        set({ settings: DEFAULT_SETTINGS })
      },

      resetCategory: () => {
        set({ settings: DEFAULT_SETTINGS })
      },

      open: () => {
        set({ isOpen: true })
      },

      close: () => {
        set({ isOpen: false })
      },

      toggle: () => {
        set((state) => ({ isOpen: !state.isOpen }))
      },

      setActivePage: (page: string) => {
        set({ activePage: page })
      },

      getSetting: (key) => {
        return get().settings[key]
      }
    }),
    {
      name: 'solo-leveling-settings',
      partialize: (state) => ({
        settings: state.settings
      })
    }
  )
)
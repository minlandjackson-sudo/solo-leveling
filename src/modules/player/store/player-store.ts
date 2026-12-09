/**
 * SOLO LEVELING - Player Store
 *
 * Central Zustand store for the Player module.
 * Orchestrates the player profile lifecycle and coordinates
 * between the leveling, XP, inventory, and achievements sub-stores.
 *
 * This store is the single source of truth for the currently
 * loaded player profile.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ID } from '@/types'
import type {
  PlayerProfile,
  PlayerProfileFormData,
  PlayerStats,
  PlayerUpdateEvent
} from '../types'
import { playerService } from '../services'
import { validateProfileField } from '../utils'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface PlayerState {
  /** The currently loaded player profile */
  profile: PlayerProfile | null
  /** Whether a profile is currently being loaded */
  isLoading: boolean
  /** Whether the profile is being saved */
  isSaving: boolean
  /** Error message from the last operation */
  error: string | null
  /** Whether the store has been initialized */
  hydrated: boolean
}

interface PlayerActions {
  /** Load the profile from the service (persistence layer) */
  loadProfile: () => Promise<PlayerProfile | null>
  /** Set the current player profile */
  setProfile: (profile: PlayerProfile) => void
  /** Update the current profile via the service (persists) */
  updateProfile: (patch: Partial<PlayerProfileFormData>) => Promise<PlayerProfile>
  /** Update the current profile locally (no persistence) */
  updateProfileLocal: (patch: Partial<PlayerProfile>) => void
  /** Create a new profile via the service (persists) */
  createProfile: (
    displayName: string,
    username?: string,
    avatar?: string | null
  ) => Promise<PlayerProfile>
  /** Delete the current profile */
  deleteProfile: (id: ID) => Promise<boolean>
  /** Clear the current profile (logout) */
  clearProfile: () => void
  /** Set loading state */
  setLoading: (isLoading: boolean) => void
  /** Set saving state */
  setSaving: (isSaving: boolean) => void
  /** Set error state */
  setError: (error: string | null) => void
  /** Update player stats */
  setStats: (stats: Partial<PlayerStats>) => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
  /** Subscribe to profile update events */
  onUpdate: (callback: (event: PlayerUpdateEvent) => void) => () => void
  /** Reset the store to its initial state */
  reset: () => void
}

export type PlayerStore = PlayerState & PlayerActions

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState: PlayerState = {
  profile: null,
  isLoading: false,
  isSaving: false,
  error: null,
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      loadProfile: async () => {
        set({ isLoading: true, error: null })
        try {
          const profile = await playerService.loadProfile()
          set({ profile, isLoading: false, hydrated: true })
          return profile
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to load profile'
          set({ error: message, isLoading: false, hydrated: true })
          return null
        }
      },

      setProfile: (profile) => {
        set({ profile, error: null })
      },

      updateProfile: async (patch) => {
        set({ isSaving: true, error: null })
        try {
          const updated = await playerService.updateProfile(patch)
          set({ profile: updated, isSaving: false })
          return updated
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to save profile'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      updateProfileLocal: (patch) => {
        const { profile } = get()
        if (!profile) return
        set({
          profile: { ...profile, ...patch, updatedAt: new Date().toISOString() }
        })
      },

      createProfile: async (displayName, username, avatar) => {
        set({ isSaving: true, error: null })
        try {
          const profile = await playerService.createProfile(
            displayName,
            username,
            avatar
          )
          set({ profile, isSaving: false, hydrated: true })
          return profile
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to create profile'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      deleteProfile: async (id) => {
        set({ isSaving: true, error: null })
        try {
          const deleted = await playerService.deleteProfile(id)
          if (deleted) {
            set({ profile: null, isSaving: false })
          } else {
            set({ isSaving: false })
          }
          return deleted
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to delete profile'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      clearProfile: () => {
        set({ profile: null, error: null })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      setSaving: (isSaving) => {
        set({ isSaving })
      },

      setError: (error) => {
        set({ error })
      },

      setStats: (stats) => {
        const { profile } = get()
        if (!profile) return
        set({
          profile: {
            ...profile,
            stats: { ...profile.stats, ...stats }
          }
        })
      },

      setHydrated: (hydrated) => {
        set({ hydrated })
      },

      onUpdate: (callback) => {
        return playerService.onUpdate(callback)
      },

      reset: () => {
        set({ ...initialState })
      }
    }),
    {
      name: 'solo-leveling-player-store',
      partialize: (state) => ({
        profile: state.profile
      })
    }
  )
)

// -----------------------------------------------------------------------------
// Validation helper (exposed for form components)
// -----------------------------------------------------------------------------

/**
 * Validates a single profile form field using the shared validator.
 * Returns an error message string, or null if valid.
 */
export function validatePlayerField<K extends keyof PlayerProfileFormData>(
  field: K,
  value: PlayerProfileFormData[K]
): string | null {
  return validateProfileField(field, value)
}


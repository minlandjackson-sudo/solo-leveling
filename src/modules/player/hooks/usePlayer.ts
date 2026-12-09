/**
 * SOLO LEVELING - usePlayer Hook
 *
 * Composable hook that exposes the player profile and actions
 * from the player store. Provides a clean API surface for
 * components to interact with player data.
 *
 * @example
 * ```tsx
 * const { profile, isLoading, updateProfile } = usePlayer()
 * ```
 */

import { useCallback, useEffect } from 'react'
import { usePlayerStore } from '../store'
import type { PlayerGender, PlayerProfile, PlayerStats } from '../types'

export function usePlayer() {
  const profile = usePlayerStore((s) => s.profile)
  const isLoading = usePlayerStore((s) => s.isLoading)
  const isSaving = usePlayerStore((s) => s.isSaving)
  const error = usePlayerStore((s) => s.error)
  const hydrated = usePlayerStore((s) => s.hydrated)

  const loadProfile = usePlayerStore((s) => s.loadProfile)
  const setProfile = usePlayerStore((s) => s.setProfile)
  const updateProfile = usePlayerStore((s) => s.updateProfile)
  const createProfile = usePlayerStore((s) => s.createProfile)
  const deleteProfile = usePlayerStore((s) => s.deleteProfile)
  const clearProfile = usePlayerStore((s) => s.clearProfile)
  const setStats = usePlayerStore((s) => s.setStats)
  const setError = usePlayerStore((s) => s.setError)
  const reset = usePlayerStore((s) => s.reset)

  // Auto-load the profile once on mount (guarded by hydrated flag)
  useEffect(() => {
    if (!hydrated) {
      loadProfile()
    }
  }, [hydrated, loadProfile])

  // ---------------------------------------------------------------------------
  // General Actions
  // ---------------------------------------------------------------------------

  const updateName = useCallback(
    (displayName: string) => {
      updateProfile({ displayName })
    },
    [updateProfile]
  )

  const updateAvatar = useCallback(
    (avatar: string | null) => {
      updateProfile({ avatar })
    },
    [updateProfile]
  )

  const updateBanner = useCallback(
    (banner: string | null) => {
      updateProfile({ banner })
    },
    [updateProfile]
  )

  const updatePlayerStats = useCallback(
    (stats: Partial<PlayerStats>) => {
      setStats(stats)
    },
    [setStats]
  )

  // ---------------------------------------------------------------------------
  // Profile Field Actions
  // ---------------------------------------------------------------------------

  const updateField = useCallback(
    <K extends keyof PlayerProfile>(
      field: K,
      value: PlayerProfile[K]
    ): Promise<PlayerProfile> => {
      return updateProfile({ [field]: value } as never)
    },
    [updateProfile]
  )

  const updateUsername = useCallback(
    (username: string) => updateProfile({ username }),
    [updateProfile]
  )
  const updateBio = useCallback(
    (bio: string) => updateProfile({ bio }),
    [updateProfile]
  )
  const updateBirthday = useCallback(
    (birthday: string) => updateProfile({ birthday }),
    [updateProfile]
  )
  const updateGender = useCallback(
    (gender: PlayerGender | null) => updateProfile({ gender }),
    [updateProfile]
  )
  const updateCountry = useCallback(
    (country: string) => updateProfile({ country }),
    [updateProfile]
  )
  const updateTimezone = useCallback(
    (timezone: string) => updateProfile({ timezone }),
    [updateProfile]
  )
  const updateLanguages = useCallback(
    (languages: string[]) => updateProfile({ languages }),
    [updateProfile]
  )
  const updateOccupation = useCallback(
    (occupation: string) => updateProfile({ occupation }),
    [updateProfile]
  )
  const updateEducation = useCallback(
    (education: string) => updateProfile({ education }),
    [updateProfile]
  )
  const updateVisionStatement = useCallback(
    (visionStatement: string) => updateProfile({ visionStatement }),
    [updateProfile]
  )
  const updateLifeMission = useCallback(
    (lifeMission: string) => updateProfile({ lifeMission }),
    [updateProfile]
  )
  const updateCurrentFocus = useCallback(
    (currentFocus: string) => updateProfile({ currentFocus }),
    [updateProfile]
  )
  const updateFavoriteQuote = useCallback(
    (favoriteQuote: string) => updateProfile({ favoriteQuote }),
    [updateProfile]
  )

  return {
    // State
    profile,
    isLoading,
    isSaving,
    error,
    hydrated,

    // Actions
    loadProfile,
    setProfile,
    updateProfile,
    createProfile,
    deleteProfile,
    clearProfile,
    setError,
    reset,

    // Convenience updates
    updateName,
    updateAvatar,
    updateBanner,
    updatePlayerStats,
    updateField,
    updateUsername,
    updateBio,
    updateBirthday,
    updateGender,
    updateCountry,
    updateTimezone,
    updateLanguages,
    updateOccupation,
    updateEducation,
    updateVisionStatement,
    updateLifeMission,
    updateCurrentFocus,
    updateFavoriteQuote
  }
}


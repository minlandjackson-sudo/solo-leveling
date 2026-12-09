/**
 * SOLO LEVELING - Player Service
 *
 * Orchestrates the player profile lifecycle: creation, loading,
 * updating, and persistence. Persists the profile as a JSON file
 * in the app's `userData` storage namespace via the typed IPC bridge.
 *
 * This is a singleton service class. Use the exported `playerService`
 * instance rather than instantiating directly.
 *
 * @example
 * ```ts
 * import { playerService } from '@/modules/player/services'
 *
 * const profile = await playerService.createProfile('Shadow Monarch')
 * ```
 */

import { DifficultyMode, type ID } from '@/types'
import type {
  PlayerProfile,
  PlayerProfileFormData,
  PlayerUpdateEvent
} from '../types'
import { DEFAULT_PLAYER_STATS, ageFromBirthday, DEFAULT_AVATAR_LOADOUT } from '../types'
import { isProfileFormValid } from '../utils'
import { PlayerServiceError } from './errors'
import { cosmeticService } from './cosmetic-service'

// -----------------------------------------------------------------------------
// Storage Keys
// -----------------------------------------------------------------------------

/** Storage namespace used for player data */
const STORAGE_NAMESPACE = 'userData' as const

/** File name for the player profile JSON */
const PROFILE_FILE = 'player-profile.json'

/** Migration-safe key for legacy single-profile storage */
const PROFILE_INDEX = 'profile'

// -----------------------------------------------------------------------------
// Player Service
// -----------------------------------------------------------------------------

export class PlayerService {
  private currentProfile: PlayerProfile | null = null
  private listeners = new Set<(event: PlayerUpdateEvent) => void>()

  /**
   * Returns the currently loaded player profile, or null if none.
   */
  getProfile(): PlayerProfile | null {
    return this.currentProfile
  }

  /**
   * Returns the storage file path segments used for persistence.
   */
  private getStoragePath(): string[] {
    return [PROFILE_INDEX, PROFILE_FILE]
  }

  /**
   * Checks whether the storage IPC bridge is available.
   */
  private isStorageAvailable(): boolean {
    return typeof window !== 'undefined' && Boolean(window.soloLeveling?.storage)
  }

  /**
   * Loads the player profile from persistent storage.
   * Returns null when no profile exists yet.
   */
  async loadProfile(_id?: ID): Promise<PlayerProfile | null> {
    if (!this.isStorageAvailable()) {
      // Fall back to in-memory profile when storage is unavailable
      return this.currentProfile
    }

    try {
      const stored = await window.soloLeveling.storage.readJson<PlayerProfile>(
        STORAGE_NAMESPACE,
        ...this.getStoragePath()
      )
      if (stored && typeof stored.id === 'string' && stored.displayName) {
        this.currentProfile = stored
        cosmeticService.hydrateFromProfile(stored)
        return stored
      }
      return null
    } catch (error) {
      console.error('[PlayerService] Failed to load profile:', error)
      throw new PlayerServiceError('Failed to load player profile', error)
    }
  }

  /**
   * Creates a new player profile with default values and persists it.
   *
   * @param displayName - Display name for the new player
   * @param username - Optional username handle
   * @param avatar - Optional avatar URL/data URI
   * @returns The created profile
   */
  async createProfile(
    displayName: string,
    username?: string,
    avatar?: string | null
  ): Promise<PlayerProfile> {
    if (!displayName || !displayName.trim()) {
      throw new PlayerServiceError('Display name is required')
    }

    const now = new Date().toISOString()
    const profile: PlayerProfile = {
      id: this.generateId(),
      displayName: displayName.trim(),
      username: (username ?? '').trim() || this.slugify(displayName),
      avatar: avatar ?? null,
      banner: null,
      bio: '',
      birthday: '',
      age: null,
      gender: null,
      country: '',
      timezone: '',
      languages: [],
      occupation: '',
      education: '',
      visionStatement: '',
      lifeMission: '',
      currentFocus: '',
      favoriteQuote: '',
      class: null,
      rank: null,
      stats: { ...DEFAULT_PLAYER_STATS },
      preferences: {
        xpMultiplier: 1,
        difficultyMode: DifficultyMode.Normal,
        showTutorials: true,
        soundEnabled: true,
        reducedMotion: false
      },
      avatarLoadout: { ...DEFAULT_AVATAR_LOADOUT },
      cosmeticUnlocks: { unlockedIds: [], unlockedAt: {} },
      createdAt: now,
      updatedAt: now
    }

    this.currentProfile = profile
    await this.persist(profile)
    return profile
  }

  /**
   * Creates or loads a profile, ensuring one always exists.
   * Used on app start to hydrate the player store.
   */
  async ensureProfile(): Promise<PlayerProfile> {
    const existing = await this.loadProfile()
    if (existing) return existing
    return this.createProfile('Player')
  }

  /**
   * Updates the current player profile from editable form data.
   * Validates the form, recomputes age, and persists.
   *
   * @param form - Partial or complete editable profile form
   * @returns The updated profile
   */
  async updateProfile(
    patch: Partial<PlayerProfileFormData>
  ): Promise<PlayerProfile> {
    if (!this.currentProfile) {
      throw new PlayerServiceError('No player profile loaded')
    }

    const merged: PlayerProfileFormData = {
      displayName: patch.displayName ?? this.currentProfile.displayName,
      username: patch.username ?? this.currentProfile.username,
      avatar: patch.avatar !== undefined ? patch.avatar : this.currentProfile.avatar,
      banner: patch.banner !== undefined ? patch.banner : this.currentProfile.banner,
      bio: patch.bio ?? this.currentProfile.bio,
      birthday: patch.birthday ?? this.currentProfile.birthday,
      gender: patch.gender !== undefined ? patch.gender : this.currentProfile.gender,
      country: patch.country ?? this.currentProfile.country,
      timezone: patch.timezone ?? this.currentProfile.timezone,
      languages: patch.languages ?? this.currentProfile.languages,
      occupation: patch.occupation ?? this.currentProfile.occupation,
      education: patch.education ?? this.currentProfile.education,
      visionStatement:
        patch.visionStatement ?? this.currentProfile.visionStatement,
      lifeMission: patch.lifeMission ?? this.currentProfile.lifeMission,
      currentFocus: patch.currentFocus ?? this.currentProfile.currentFocus,
      favoriteQuote: patch.favoriteQuote ?? this.currentProfile.favoriteQuote
    }

    // Validate before applying
    if (!isProfileFormValid(merged)) {
      throw new PlayerServiceError('Profile contains invalid fields')
    }

    const updated: PlayerProfile = {
      ...this.currentProfile,
      ...merged,
      // Derive age from birthday
      age: ageFromBirthday(merged.birthday),
      // Preserve cosmetic data
      avatarLoadout: this.currentProfile.avatarLoadout,
      cosmeticUnlocks: this.currentProfile.cosmeticUnlocks,
      updatedAt: new Date().toISOString()
    }

    this.currentProfile = updated
    await this.persist(updated)
    return updated
  }

  /**
   * Persists the given profile to the storage namespace.
   */
  private async persist(profile: PlayerProfile): Promise<void> {
    if (!this.isStorageAvailable()) {
      // No persistence layer available - keep in memory only
      return
    }
    try {
      await window.soloLeveling.storage.writeJson(
        STORAGE_NAMESPACE,
        profile,
        ...this.getStoragePath()
      )
    } catch (error) {
      console.error('[PlayerService] Failed to persist profile:', error)
      throw new PlayerServiceError('Failed to save player profile', error)
    }
  }

  /**
   * Deletes the player profile from storage.
   *
   * @param id - Profile ID to delete
   * @returns True if the profile was removed
   */
  async deleteProfile(id: ID): Promise<boolean> {
    let deleted = false
    if (this.isStorageAvailable()) {
      try {
        deleted = await window.soloLeveling.storage.delete(
          STORAGE_NAMESPACE,
          ...this.getStoragePath()
        )
      } catch (error) {
        console.error('[PlayerService] Failed to delete profile:', error)
      }
    }

    if (this.currentProfile?.id === id) {
      this.currentProfile = null
      deleted = true
    }

    return deleted
  }

  /**
   * Subscribes to player profile change events.
   * Returns an unsubscribe function.
   */
  onUpdate(callback: (event: PlayerUpdateEvent) => void): () => void {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }

  /**
   * Emits a profile change event to all listeners.
   */
  emitUpdate(field: keyof PlayerProfile, previous: unknown, current: unknown): void {
    const event: PlayerUpdateEvent = { field, previous, current }
    this.listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('[PlayerService] Listener error:', error)
      }
    })
  }

  /**
   * Generates a lightweight unique ID for new profiles.
   */
  private generateId(): ID {
    return `player_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
  }

  /**
   * Converts a display name into a URL-safe username slug.
   */
  private slugify(value: string): string {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
      .slice(0, 24)
  }
}

/** Singleton instance */
export const playerService = new PlayerService()


/**
 * SOLO LEVELING - Player Domain Types
 *
 * Core player entity types: profile, stats, class, and rank.
 * Reuses shared base types (ID, ISODateString) from '@/types'.
 */

import type { ID, ISODateString, UserPreferences } from '@/types'
import type { AvatarLoadout, CosmeticUnlocks } from './cosmetic'

// -----------------------------------------------------------------------------
// Player Class
// -----------------------------------------------------------------------------

/** Player class identity within the RPG system */
export interface PlayerClass {
  /** Unique class identifier (e.g. 'awakened') */
  id: ID
  /** Display name of the class */
  name: string
  /** Minimum level required to unlock this class */
  minLevel: number
  /** Optional flavor description */
  description?: string
}

// -----------------------------------------------------------------------------
// Player Rank
// -----------------------------------------------------------------------------

/** Rank animation types for visual feedback */
export type RankAnimation = 'none' | 'glow-pulse' | 'float' | 'pulse-border' | 'shimmer' | 'breathe'

/** Badge configuration for a rank */
export interface RankBadgeConfig {
  /** Lucide icon identifier */
  icon: string
  /** Short label for badge display */
  label: string
}

/** Player rank tier */
export interface PlayerRank {
  id: ID
  name: string
  minLevel: number
  description: string
  requirements: string[]
  rewards: string[]
  unlocks: string[]
  rankColor: string
  rankTheme: string
  rankAnimation: RankAnimation
  badge: RankBadgeConfig
}

// -----------------------------------------------------------------------------
// Player Stats
// -----------------------------------------------------------------------------

/** Core numerical attributes of the player */
export interface PlayerStats {
  /** Strength attribute */
  strength: number
  /** Agility attribute */
  agility: number
  /** Vitality attribute */
  vitality: number
  /** Intelligence attribute */
  intelligence: number
  /** Perception attribute */
  perception: number
  /** Available attribute points for allocation */
  attributePoints: number
}

/** Default player stats */
export const DEFAULT_PLAYER_STATS: PlayerStats = {
  strength: 1,
  agility: 1,
  vitality: 1,
  intelligence: 1,
  perception: 1,
  attributePoints: 0
}

// -----------------------------------------------------------------------------
// Player Profile
// -----------------------------------------------------------------------------

/** Supported gender identities for the player profile */
export type PlayerGender = 'male' | 'female' | 'non-binary' | 'other' | 'prefer-not-to-say'

/** Options for a selectable profile field (country, timezone, language) */
export interface ProfileOption {
  /** Option value stored in the profile */
  value: string
  /** Human-readable label */
  label: string
}

/** Full player profile persisted across sessions */
export interface PlayerProfile {
  /** Unique player identifier */
  id: ID
  /** Player display name (e.g. 'Shadow Monarch') */
  displayName: string
  /** Player username (unique handle, e.g. '@shadow') */
  username: string
  /** Player avatar URL or data URI */
  avatar: string | null
  /** Player banner image URL or data URI */
  banner: string | null
  /** Short biographical summary */
  bio: string
  /** Date of birth (YYYY-MM-DD) */
  birthday: string
  /** Calculated age (derived from birthday) */
  age: number | null
  /** Player gender identity */
  gender: PlayerGender | null
  /** Country of residence (ISO code or name) */
  country: string
  /** IANA timezone identifier (e.g. 'America/New_York') */
  timezone: string
  /** Languages spoken (ISO 639-1 codes) */
  languages: string[]
  /** Occupation / job title */
  occupation: string
  /** Educational background */
  education: string
  /** Personal vision statement */
  visionStatement: string
  /** Life mission statement */
  lifeMission: string
  /** Current primary focus / goal */
  currentFocus: string
  /** Favorite motivational quote */
  favoriteQuote: string
  /** Player class reference */
  class: PlayerClass | null
  /** Player rank reference */
  rank: PlayerRank | null
  /** Core player stats */
  stats: PlayerStats
  /** User preferences affecting XP and difficulty */
  preferences: UserPreferences
  /** Current avatar cosmetic loadout */
  avatarLoadout: AvatarLoadout
  /** Unlocked cosmetic assets */
  cosmeticUnlocks: CosmeticUnlocks
  /** When the player was created */
  createdAt: ISODateString
  /** When the player was last updated */
  updatedAt: ISODateString
}

/**
 * Editable form data for the player profile.
 * Mirrors PlayerProfile but omits system-managed fields.
 */
export type PlayerProfileFormData = Pick<
  PlayerProfile,
  | 'displayName'
  | 'username'
  | 'avatar'
  | 'banner'
  | 'bio'
  | 'birthday'
  | 'gender'
  | 'country'
  | 'timezone'
  | 'languages'
  | 'occupation'
  | 'education'
  | 'visionStatement'
  | 'lifeMission'
  | 'currentFocus'
  | 'favoriteQuote'
>

/** Default editable form values (for a new profile / reset) */
export const DEFAULT_PROFILE_FORM: PlayerProfileFormData = {
  displayName: '',
  username: '',
  avatar: null,
  banner: null,
  bio: '',
  birthday: '',
  gender: null,
  country: '',
  timezone: '',
  languages: [],
  occupation: '',
  education: '',
  visionStatement: '',
  lifeMission: '',
  currentFocus: '',
  favoriteQuote: ''
}

/** Returns the player's age from a birthday string, or null if invalid. */
export function ageFromBirthday(birthday: string): number | null {
  if (!birthday) return null
  const date = new Date(`${birthday}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - date.getFullYear()
  const monthDiff = now.getMonth() - date.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < date.getDate())) {
    age -= 1
  }
  return age >= 0 ? age : null
}

// -----------------------------------------------------------------------------
// Player Events
// -----------------------------------------------------------------------------

/** Events emitted by the player system */
export interface PlayerUpdateEvent {
  /** Identifier of the changed field */
  field: keyof PlayerProfile
  /** Previous value */
  previous: unknown
  /** New value */
  current: unknown
}


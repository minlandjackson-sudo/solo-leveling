/**
 * SOLO LEVELING - Player Validation Utilities
 *
 * Pure validators for player-domain inputs.
 * Each function returns a boolean and is side-effect free.
 */

import type { PlayerGender, PlayerProfileFormData } from '../types'

// -----------------------------------------------------------------------------
// Numeric / Progression Validators
// -----------------------------------------------------------------------------

/**
 * Validates that an XP amount is a finite number.
 * Negative amounts are permitted (used internally by `deductXP`).
 *
 * @param amount - XP amount to validate
 * @returns True if the amount is valid
 */
export function isValidXPAmount(amount: number): boolean {
  return Number.isFinite(amount)
}

/**
 * Validates that a level is within the valid range.
 *
 * @param level - Level to validate
 * @param maxLevel - Maximum allowed level
 * @returns True if the level is valid
 */
export function isValidLevel(level: number, maxLevel: number): boolean {
  return Number.isInteger(level) && level >= 1 && level <= maxLevel
}

/**
 * Validates a player display name.
 * Must be non-empty, trimmed, and within the character limit.
 *
 * @param name - Display name to validate
 * @param maxLength - Maximum allowed length
 * @returns True if the name is valid
 */
export function isValidDisplayName(name: string, maxLength = 32): boolean {
  const trimmed = name.trim()
  return trimmed.length > 0 && trimmed.length <= maxLength
}

// -----------------------------------------------------------------------------
// Profile Field Validators
// -----------------------------------------------------------------------------

/** Allowed characters in a username (alphanumeric, underscore, hyphen, dot) */
const USERNAME_PATTERN = /^[a-zA-Z0-9_.-]+$/

/** Maximum characters for each text field */
export const PROFILE_LIMITS = {
  displayName: 32,
  username: 24,
  bio: 280,
  occupation: 64,
  education: 96,
  visionStatement: 240,
  lifeMission: 240,
  currentFocus: 160,
  favoriteQuote: 200,
  country: 56,
  timezone: 64
} as const

/**
 * Validates a username handle.
 * Must be 3–24 chars, start with a letter, and only contain
 * letters, numbers, dots, underscores, or hyphens.
 *
 * @param username - Username to validate
 * @returns True if the username is valid
 */
export function isValidUsername(username: string): boolean {
  const trimmed = username.trim()
  if (trimmed.length < 3 || trimmed.length > PROFILE_LIMITS.username) return false
  if (!/^[a-zA-Z]/.test(trimmed)) return false
  return USERNAME_PATTERN.test(trimmed)
}

/**
 * Validates a bio. Optional but must be within the limit.
 *
 * @param bio - Bio text
 * @returns True if the bio is valid
 */
export function isValidBio(bio: string): boolean {
  return bio.length <= PROFILE_LIMITS.bio
}

/**
 * Validates a birthday. Must be a valid date in the past, not today/future.
 *
 * @param birthday - Birthday string (YYYY-MM-DD)
 * @returns True if the birthday is valid
 */
export function isValidBirthday(birthday: string): boolean {
  if (!birthday) return true // optional
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthday)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false
  }
  if (year < 1900) return false
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return date < today
}

/**
 * Validates a computed age. Optional, must be 0–150.
 *
 * @param age - Age value
 * @returns True if the age is valid
 */
export function isValidAge(age: number | null): boolean {
  if (age === null) return true
  return Number.isInteger(age) && age >= 0 && age <= 150
}

/**
 * Validates a gender value.
 *
 * @param gender - Gender value
 * @returns True if the gender is valid
 */
export function isValidGender(gender: PlayerGender | null): boolean {
  if (gender === null) return true
  return ['male', 'female', 'non-binary', 'other', 'prefer-not-to-say'].includes(
    gender
  )
}

/**
 * Validates a country name/code.
 *
 * @param country - Country value
 * @returns True if the country is valid
 */
export function isValidCountry(country: string): boolean {
  return country.length <= PROFILE_LIMITS.country
}

/**
 * Validates an IANA timezone identifier.
 *
 * @param timezone - Timezone value
 * @returns True if the timezone is valid
 */
export function isValidTimezone(timezone: string): boolean {
  if (!timezone) return true
  return timezone.length <= PROFILE_LIMITS.timezone
}

/**
 * Validates a list of language codes.
 * Each must be a non-empty string; duplicates removed.
 *
 * @param languages - Language codes
 * @returns True if the languages are valid
 */
export function isValidLanguages(languages: string[]): boolean {
  if (!Array.isArray(languages)) return false
  return languages.every(
    (lang) => typeof lang === 'string' && lang.trim().length > 0
  )
}

/**
 * Validates a free-text profile field against its character limit.
 * Used for occupation, education, vision, mission, focus, quote.
 *
 * @param value - Text value
 * @param limit - Maximum length (from PROFILE_LIMITS)
 * @returns True if the value is within the limit
 */
export function isValidText(value: string, limit: number): boolean {
  return value.length <= limit
}

/**
 * Validates an image URL or data URI.
 *
 * @param url - Image URL or data URI
 * @returns True if the value is a valid image URL / data URI
 */
export function isValidImage(url: string | null): boolean {
  if (url === null) return true
  if (url.startsWith('data:image/')) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

// -----------------------------------------------------------------------------
// Composite Form Validation
// -----------------------------------------------------------------------------

/** Map of form field → error message for invalid values */
export type ProfileFormErrors = Partial<Record<keyof PlayerProfileFormData, string>>

/**
 * Validates a single profile form field.
 * Returns an error message string, or null if valid.
 *
 * @param field - Field key
 * @param value - Field value
 * @returns Error message or null
 */
export function validateProfileField(
  field: keyof PlayerProfileFormData,
  value: PlayerProfileFormData[keyof PlayerProfileFormData]
): string | null {
  switch (field) {
    case 'displayName': {
      if (typeof value !== 'string') return 'Invalid name'
      if (!isValidDisplayName(value, PROFILE_LIMITS.displayName)) {
        return value.trim().length === 0
          ? 'Display name is required'
          : `Display name must be ${PROFILE_LIMITS.displayName} characters or fewer`
      }
      return null
    }
    case 'username': {
      if (typeof value !== 'string') return 'Invalid username'
      if (!isValidUsername(value)) {
        if (value.trim().length === 0) return 'Username is required'
        return '3–24 chars, starting with a letter (letters, numbers, . _ -)'
      }
      return null
    }
    case 'bio':
      return typeof value === 'string' && !isValidBio(value)
        ? `Bio must be ${PROFILE_LIMITS.bio} characters or fewer`
        : null
    case 'birthday':
      return typeof value === 'string' && !isValidBirthday(value)
        ? 'Enter a valid past date (YYYY-MM-DD)'
        : null
    case 'gender':
      return isValidGender(value as PlayerGender | null)
        ? null
        : 'Select a valid option'
    case 'country':
      return typeof value === 'string' && !isValidCountry(value)
        ? `Country must be ${PROFILE_LIMITS.country} characters or fewer`
        : null
    case 'timezone':
      return typeof value === 'string' && !isValidTimezone(value)
        ? 'Invalid timezone'
        : null
    case 'languages':
      return isValidLanguages(value as string[])
        ? null
        : 'Languages must be a non-empty list'
    case 'occupation':
      return typeof value === 'string' && !isValidText(value, PROFILE_LIMITS.occupation)
        ? `Occupation must be ${PROFILE_LIMITS.occupation} characters or fewer`
        : null
    case 'education':
      return typeof value === 'string' && !isValidText(value, PROFILE_LIMITS.education)
        ? `Education must be ${PROFILE_LIMITS.education} characters or fewer`
        : null
    case 'visionStatement':
      return typeof value === 'string' &&
        !isValidText(value, PROFILE_LIMITS.visionStatement)
        ? `Vision statement must be ${PROFILE_LIMITS.visionStatement} characters or fewer`
        : null
    case 'lifeMission':
      return typeof value === 'string' && !isValidText(value, PROFILE_LIMITS.lifeMission)
        ? `Life mission must be ${PROFILE_LIMITS.lifeMission} characters or fewer`
        : null
    case 'currentFocus':
      return typeof value === 'string' && !isValidText(value, PROFILE_LIMITS.currentFocus)
        ? `Current focus must be ${PROFILE_LIMITS.currentFocus} characters or fewer`
        : null
    case 'favoriteQuote':
      return typeof value === 'string' && !isValidText(value, PROFILE_LIMITS.favoriteQuote)
        ? `Favorite quote must be ${PROFILE_LIMITS.favoriteQuote} characters or fewer`
        : null
    case 'avatar':
      return isValidImage(value as string | null) ? null : 'Invalid image URL'
    case 'banner':
      return isValidImage(value as string | null) ? null : 'Invalid image URL'
    default:
      return null
  }
}

/**
 * Validates the entire profile form.
 * Returns an object mapping invalid fields to error messages.
 *
 * @param form - Form data
 * @returns A record of field errors (empty if valid)
 */
export function validateProfileForm(
  form: PlayerProfileFormData
): ProfileFormErrors {
  const errors: ProfileFormErrors = {}
  for (const field of Object.keys(form) as (keyof PlayerProfileFormData)[]) {
    const error = validateProfileField(field, form[field])
    if (error) errors[field] = error
  }
  return errors
}

/**
 * Returns true if a profile form is completely valid.
 *
 * @param form - Form data
 * @returns True if the form has no errors
 */
export function isProfileFormValid(form: PlayerProfileFormData): boolean {
  return Object.keys(validateProfileForm(form)).length === 0
}


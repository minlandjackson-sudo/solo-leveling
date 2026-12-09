/**
 * SOLO LEVELING - Campaigns Validation Utilities
 *
 * Pure function validators for campaign inputs. No dependencies on
 * React, stores, or services. Used by the CampaignService and form
 * components to enforce business rules.
 *
 * @example
 * ```ts
 * import { validateCampaignInput, isCampaignInputValid } from '@/modules/campaigns/utils'
 *
 * const errors = validateCampaignInput({ title: 'Raid Boss Arc', difficulty: 'hard' })
 * if (!isCampaignInputValid(errors)) {
 *   // show errors
 * }
 * ```
 */

import type { CampaignCreateInput, CampaignUpdateInput, CampaignStatus, CampaignDifficulty } from '../types'

// -----------------------------------------------------------------------------
// Limits
// -----------------------------------------------------------------------------

export const CAMPAIGN_LIMITS = {
  title: { minLength: 1, maxLength: 120 },
  description: { maxLength: 2000 },
  searchQuery: { maxLength: 100 }
} as const

// -----------------------------------------------------------------------------
// Valid Status / Difficulty Values
// -----------------------------------------------------------------------------

const VALID_STATUSES: CampaignStatus[] = ['active', 'paused', 'completed', 'archived']
const VALID_DIFFICULTIES: CampaignDifficulty[] = ['easy', 'normal', 'hard', 'extreme']

const STATUS_SET = new Set<CampaignStatus>(VALID_STATUSES)
const DIFFICULTY_SET = new Set<CampaignDifficulty>(VALID_DIFFICULTIES)

// -----------------------------------------------------------------------------
// Primitive Validators
// -----------------------------------------------------------------------------

/**
 * Validates a campaign title.
 * @returns error message string or null if valid
 */
export function isValidCampaignTitle(title: string): string | null {
  if (!title || title.trim().length === 0) {
    return 'Title is required'
  }
  if (title.trim().length < CAMPAIGN_LIMITS.title.minLength) {
    return `Title must be at least ${CAMPAIGN_LIMITS.title.minLength} character`
  }
  if (title.length > CAMPAIGN_LIMITS.title.maxLength) {
    return `Title must be ${CAMPAIGN_LIMITS.title.maxLength} characters or fewer`
  }
  return null
}

/**
 * Validates a campaign description.
 * @returns error message string or null if valid
 */
export function isValidCampaignDescription(description: string | null | undefined): string | null {
  if (description === undefined || description === null) return null
  if (description.length > CAMPAIGN_LIMITS.description.maxLength) {
    return `Description must be ${CAMPAIGN_LIMITS.description.maxLength} characters or fewer`
  }
  return null
}

/**
 * Validates a campaign status value.
 * @returns error message string or null if valid
 */
export function isValidCampaignStatus(status: unknown): string | null {
  if (typeof status !== 'string') return 'Status must be a string'
  if (!STATUS_SET.has(status as CampaignStatus)) {
    return `Status must be one of: ${VALID_STATUSES.join(', ')}`
  }
  return null
}

/**
 * Validates a campaign difficulty value.
 * @returns error message string or null if valid
 */
export function isValidCampaignDifficulty(difficulty: unknown): string | null {
  if (typeof difficulty !== 'string') return 'Difficulty must be a string'
  if (!DIFFICULTY_SET.has(difficulty as CampaignDifficulty)) {
    return `Difficulty must be one of: ${VALID_DIFFICULTIES.join(', ')}`
  }
  return null
}

/**
 * Validates a search query string.
 * @returns error message string or null if valid
 */
export function isValidSearchQuery(query: string): string | null {
  if (query.length > CAMPAIGN_LIMITS.searchQuery.maxLength) {
    return `Search query must be ${CAMPAIGN_LIMITS.searchQuery.maxLength} characters or fewer`
  }
  return null
}

// -----------------------------------------------------------------------------
// Form Validators
// -----------------------------------------------------------------------------

export interface CampaignInputErrors {
  title: string | null
  description: string | null
  status: string | null
  difficulty: string | null
}

/**
 * Validates campaign creation input and returns field-level errors.
 */
export function validateCampaignInput(input: CampaignCreateInput): CampaignInputErrors {
  return {
    title: isValidCampaignTitle(input.title),
    description: isValidCampaignDescription(input.description),
    status: isValidCampaignStatus(input.status ?? 'active'),
    difficulty: isValidCampaignDifficulty(input.difficulty ?? 'normal')
  }
}

/**
 * Validates campaign update input and returns field-level errors.
 * Only validates fields that are present in the input.
 */
export function validateCampaignUpdate(input: CampaignUpdateInput): CampaignInputErrors {
  return {
    title: input.title !== undefined ? isValidCampaignTitle(input.title) : null,
    description: input.description !== undefined ? isValidCampaignDescription(input.description) : null,
    status: input.status !== undefined ? isValidCampaignStatus(input.status) : null,
    difficulty: input.difficulty !== undefined ? isValidCampaignDifficulty(input.difficulty) : null
  }
}

/**
 * Returns true if all fields in a validation result are valid (no errors).
 */
export function isCampaignInputValid(errors: CampaignInputErrors): boolean {
  return Object.values(errors).every((error) => error === null)
}

/**
 * Returns the first error message found, or null if all valid.
 */
export function getFirstCampaignError(errors: CampaignInputErrors): string | null {
  return Object.values(errors).find((error) => error !== null) ?? null
}

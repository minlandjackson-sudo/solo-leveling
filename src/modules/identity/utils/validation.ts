/**
 * SOLO LEVELING - Identity Validation Utilities
 *
 * Pure validators for identity entry inputs.
 * Each function is side-effect free and returns a boolean / error string.
 */

import type { IdentityEntry, IdentityEntryInput } from '../types'

// -----------------------------------------------------------------------------
// Limits
// -----------------------------------------------------------------------------

/** Character limits for identity fields */
export const IDENTITY_LIMITS = {
  title: 80,
  description: 4000,
  tag: 24,
  maxTags: 8
} as const

// -----------------------------------------------------------------------------
// Field Validators
// -----------------------------------------------------------------------------

/**
 * Validates an entry title.
 * Required, trimmed, within the character limit.
 *
 * @param title - Entry title
 * @returns True if valid
 */
export function isValidTitle(title: string): boolean {
  const trimmed = title.trim()
  return trimmed.length > 0 && trimmed.length <= IDENTITY_LIMITS.title
}

/**
 * Validates an entry description (rich text).
 * Optional but must be within the character limit.
 *
 * @param description - Rich text description
 * @returns True if valid
 */
export function isValidDescription(description: string): boolean {
  return description.length <= IDENTITY_LIMITS.description
}

/**
 * Validates a single tag.
 * Optional, non-empty when provided, within the character limit.
 *
 * @param tag - Tag value
 * @returns True if valid
 */
export function isValidTag(tag: string): boolean {
  const trimmed = tag.trim()
  return trimmed.length > 0 && trimmed.length <= IDENTITY_LIMITS.tag
}

/**
 * Validates a tag list.
 * Must be an array with at most maxTags items, each valid and unique.
 *
 * @param tags - Tag list
 * @returns True if valid
 */
export function isValidTags(tags: string[]): boolean {
  if (!Array.isArray(tags)) return false
  if (tags.length > IDENTITY_LIMITS.maxTags) return false
  const seen = new Set<string>()
  for (const tag of tags) {
    if (!isValidTag(tag)) return false
    const key = tag.trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
  }
  return true
}

// -----------------------------------------------------------------------------
// Composite Validation
// -----------------------------------------------------------------------------

/** Field-level error map for an identity entry input */
export type IdentityEntryErrors = Partial<
  Record<keyof IdentityEntryInput, string>
>

/**
 * Validates a single identity entry input field.
 * Returns an error message string, or null if valid.
 *
 * @param field - Field key
 * @param value - Field value
 * @returns Error message or null
 */
export function validateIdentityField(
  field: keyof IdentityEntryInput,
  value: IdentityEntryInput[keyof IdentityEntryInput]
): string | null {
  switch (field) {
    case 'title':
      if (typeof value !== 'string') return 'Invalid title'
      if (!isValidTitle(value)) {
        return value.trim().length === 0
          ? 'Title is required'
          : `Title must be ${IDENTITY_LIMITS.title} characters or fewer`
      }
      return null
    case 'description':
      return typeof value === 'string' && !isValidDescription(value)
        ? `Description must be ${IDENTITY_LIMITS.description} characters or fewer`
        : null
    case 'tags':
      return isValidTags(value as string[])
        ? null
        : `Up to ${IDENTITY_LIMITS.maxTags} unique tags, ${IDENTITY_LIMITS.tag} chars each`
    default:
      return null
  }
}

/**
 * Validates a full identity entry input.
 *
 * @param input - Entry input
 * @returns A record of field errors (empty if valid)
 */
export function validateIdentityEntry(
  input: IdentityEntryInput
): IdentityEntryErrors {
  const errors: IdentityEntryErrors = {}
  for (const field of Object.keys(input) as (keyof IdentityEntryInput)[]) {
    const error = validateIdentityField(field, input[field])
    if (error) errors[field] = error
  }
  return errors
}

/**
 * Returns true if an identity entry input is completely valid.
 *
 * @param input - Entry input
 * @returns True if no errors
 */
export function isIdentityEntryValid(input: IdentityEntryInput): boolean {
  return Object.keys(validateIdentityEntry(input)).length === 0
}

// -----------------------------------------------------------------------------
// Rich Text Sanitization
// -----------------------------------------------------------------------------

/**
 * Minimal HTML sanitizer for identity rich text.
 * Allows a safe subset of tags and strips dangerous content.
 *
 * @param html - Raw HTML from the editor
 * @returns Sanitized HTML string
 */
export function sanitizeRichText(html: string): string {
  if (!html) return ''

  // Strip script/style/iframe/object/embed tags and their contents
  let cleaned = html.replace(
    /<(script|style|iframe|object|embed|form|link|meta)[^>]*>[\s\S]*?<\/\1>/gi,
    ''
  )

  // Remove remaining dangerous tags and attributes
  cleaned = cleaned.replace(/<(script|style|iframe|object|embed|form|link|meta)\b[^>]*>/gi, '')
  cleaned = cleaned.replace(/<(script|style|iframe|object|embed|form|link|meta)\b[^>]*\/?>/gi, '')
  cleaned = cleaned.replace(
    /\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,
    ''
  )
  cleaned = cleaned.replace(
    /\s(href|src)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*'|[^\s>]*javascript:[^\s>]*)/gi,
    ' '
  )

  // Allow a safe subset of inline elements and formatting
  cleaned = cleaned.replace(
    /<\/(p|br|div|ul|ol|li|strong|b|em|i|u|s|blockquote|h1|h2|h3|h4|code|pre|span|a|hr)>/gi,
    (match) => match.toLowerCase()
  )
  cleaned = cleaned.replace(
    /<(p|br|div|ul|ol|li|strong|b|em|i|u|s|blockquote|h1|h2|h3|h4|code|pre|span|a|hr)(\s[^>]*)?>/gi,
    (_match: string, tag: string, attrs: string) => {
      const safeTag = tag.toLowerCase()
      if (safeTag === 'a') {
        // Keep href for links, but only http/https/mailto
        const hrefMatch = /href\s*=\s*("[^"]*"|'[^']*')/i.exec(attrs ?? '')
        if (hrefMatch) {
          const href = hrefMatch[1].replace(/["']/g, '')
          if (/^(https?:|mailto:)/i.test(href)) {
            return `<a href="${href}" target="_blank" rel="noopener noreferrer">`
          }
        }
        return '<a>'
      }
      return `<${safeTag}>`
    }
  )

  return cleaned
}

/**
 * Strips all HTML tags, returning plain text.
 * Used for search indexing.
 *
 * @param html - Rich text HTML
 * @returns Plain text
 */
export function stripRichText(html: string): string {
  if (!html) return ''
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

// -----------------------------------------------------------------------------
// Entry Helpers
// -----------------------------------------------------------------------------

/** Returns whether an entry is considered "empty" (not yet filled in) */
export function isEntryEmpty(entry: IdentityEntry): boolean {
  return (
    entry.title.trim().length === 0 &&
    stripRichText(entry.description).trim().length === 0
  )
}


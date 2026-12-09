/**
 * SOLO LEVELING - Configuration Validation
 *
 * Central validation layer for configuration values.
 * Provides a registry of typed validators that can be attached
 * to config entries via their `rule` metadata.
 *
 * Features:
 * - Built-in validators for common kinds (string, number, integer,
 *   boolean, enum, url, keybind)
 * - Coercion of raw input (e.g. string "42" -> number 42)
 * - Validation results with `errors` and `warnings` severity levels
 * - `validate()` helper that reads the rule from an entry
 */

import type {
  ConfigEntry,
  ConfigEntryRule,
  ConfigKey,
  ConfigValidationIssue,
  ConfigValidationResult
} from '@shared/config'

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

/** Builds a validation result from a list of issues (optionally coercing value) */
function buildResult(
  issues: ConfigValidationIssue[],
  value?: unknown
): ConfigValidationResult {
  const errors = issues.filter((i) => i.severity === 'error')
  const warnings = issues.filter((i) => i.severity === 'warning')
  return {
    valid: errors.length === 0,
    issues,
    errors,
    warnings,
    value: issues.length === 0 ? value : undefined
  }
}

/** Creates a single issue */
function issue(code: string, message: string, severity: 'error' | 'warning'): ConfigValidationIssue {
  return { code, message, severity }
}

// -----------------------------------------------------------------------------
// Primitive Validators
// -----------------------------------------------------------------------------

/** Validates and coerces a string value */
export function validateString(
  value: unknown,
  rule: ConfigEntryRule
): ConfigValidationResult {
  const issues: ConfigValidationIssue[] = []
  let coerced: string

  if (typeof value === 'string') {
    coerced = value
  } else if (typeof value === 'number' || typeof value === 'boolean') {
    // Coerce scalars to their string representation
    coerced = String(value)
    issues.push(issue('STRING_COERCED', 'Value was coerced to a string', 'warning'))
  } else {
    return buildResult([issue('NOT_STRING', 'Value must be a string', 'error')], value)
  }

  if (rule.required !== false && coerced.length === 0) {
    issues.push(issue('STRING_EMPTY', 'Value must not be empty', 'error'))
  }

  if (rule.minLength !== undefined && coerced.length < rule.minLength) {
    issues.push(
      issue(
        'STRING_TOO_SHORT',
        `Value must be at least ${rule.minLength} characters (got ${coerced.length})`,
        'error'
      )
    )
  }

  if (rule.maxLength !== undefined && coerced.length > rule.maxLength) {
    issues.push(
      issue(
        'STRING_TOO_LONG',
        `Value must be at most ${rule.maxLength} characters (got ${coerced.length})`,
        'error'
      )
    )
  }

  if (rule.pattern && !new RegExp(rule.pattern).test(coerced)) {
    issues.push(issue('STRING_PATTERN', 'Value does not match the required pattern', 'error'))
  }

  return buildResult(issues, issues.length === 0 ? coerced : undefined)
}

/** Validates a number value (floating point) */
export function validateNumber(
  value: unknown,
  rule: ConfigEntryRule
): ConfigValidationResult {
  const issues: ConfigValidationIssue[] = []
  let num: number

  if (typeof value === 'number' && Number.isFinite(value)) {
    num = value
  } else if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    num = Number(value)
    issues.push(issue('NUMBER_COERCED', 'Value was coerced from string to number', 'warning'))
  } else {
    return buildResult([issue('NOT_NUMBER', 'Value must be a finite number', 'error')], value)
  }

  if (rule.min !== undefined && num < rule.min) {
    issues.push(
      issue('NUMBER_TOO_SMALL', `Value must be >= ${rule.min} (got ${num})`, 'error')
    )
  }

  if (rule.max !== undefined && num > rule.max) {
    issues.push(issue('NUMBER_TOO_LARGE', `Value must be <= ${rule.max} (got ${num})`, 'error'))
  }

  return buildResult(issues, issues.length === 0 ? num : undefined)
}

/** Validates an integer number */
export function validateInteger(
  value: unknown,
  rule: ConfigEntryRule
): ConfigValidationResult {
  const result = validateNumber(value, rule)
  if (!result.valid) return result

  const num = result.value as number
  if (!Number.isInteger(num)) {
    return buildResult([issue('NOT_INTEGER', 'Value must be an integer', 'error')], value)
  }
  return result
}

/** Validates a boolean value */
export function validateBoolean(
  value: unknown,
  _rule: ConfigEntryRule
): ConfigValidationResult {
  if (typeof value === 'boolean') {
    return buildResult([], value)
  }

  if (value === 'true' || value === 'false' || value === 1 || value === 0) {
    const coerced = value === 'true' || value === 1
    return buildResult(
      [issue('BOOLEAN_COERCED', 'Value was coerced to a boolean', 'warning')],
      coerced
    )
  }

  return buildResult([issue('NOT_BOOLEAN', 'Value must be a boolean', 'error')], value)
}

/** Validates a value against an enum of allowed options */
export function validateEnum(
  value: unknown,
  rule: ConfigEntryRule
): ConfigValidationResult {
  const allowed = rule.values ?? []
  if (allowed.length === 0) {
    return buildResult([issue('ENUM_NO_VALUES', 'Enum rule has no allowed values', 'error')], value)
  }

  if (allowed.includes(value)) {
    return buildResult([], value)
  }

  // Try strict-equality coercion for string/number representations
  const stringAllowed = allowed.map(String)
  const stringValue = String(value)
  if (stringAllowed.includes(stringValue)) {
    const matched = allowed[stringAllowed.indexOf(stringValue)]
    return buildResult(
      [issue('ENUM_COERCED', 'Value was coerced to a matching enum option', 'warning')],
      matched
    )
  }

  return buildResult(
    [issue('NOT_IN_ENUM', `Value must be one of: ${stringAllowed.join(', ')}`, 'error')],
    value
  )
}

/** Validates a URL value */
export function validateUrl(value: unknown, rule: ConfigEntryRule): ConfigValidationResult {
  if (typeof value !== 'string' || value.trim() === '') {
    return buildResult([issue('NOT_URL', 'Value must be a non-empty URL string', 'error')], value)
  }

  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    return buildResult([issue('INVALID_URL', 'Value is not a valid URL', 'error')], value)
  }

  const protocols = rule.protocols ?? ['http:', 'https:']
  if (!protocols.includes(parsed.protocol)) {
    return buildResult(
      [
        issue(
          'URL_PROTOCOL',
          `URL protocol must be one of: ${protocols.join(', ')} (got ${parsed.protocol})`,
          'error'
        )
      ],
      value
    )
  }

  return buildResult([], value)
}

/** Validates a keyboard shortcut string (e.g. CmdOrCtrl+Shift+K) */
export function validateKeybind(value: unknown, _rule: ConfigEntryRule): ConfigValidationResult {
  if (typeof value !== 'string' || value.trim() === '') {
    return buildResult([issue('NOT_KEYBIND', 'Value must be a non-empty keybind string', 'error')], value)
  }

  // Allow letters/digits/F-keys, modifiers, '+' separators, and spaces
  const pattern = /^[A-Za-z0-9+\s-]+$/
  if (!pattern.test(value)) {
    return buildResult(
      [issue('KEYBIND_PATTERN', 'Keybind contains unsupported characters', 'error')],
      value
    )
  }

  const parts = value.split('+').map((p) => p.trim()).filter(Boolean)
  if (parts.length === 0) {
    return buildResult([issue('KEYBIND_EMPTY', 'Keybind must contain at least one key', 'error')], value)
  }

  return buildResult([], value)
}

// -----------------------------------------------------------------------------
// Validator Dispatch
// -----------------------------------------------------------------------------

/** All built-in validator functions, keyed by ConfigValueKind */
export const VALIDATORS: Record<string, (value: unknown, rule: ConfigEntryRule) => ConfigValidationResult> = {
  string: validateString,
  number: validateNumber,
  integer: validateInteger,
  boolean: validateBoolean,
  enum: validateEnum,
  url: validateUrl,
  keybind: validateKeybind,
  any: (value: unknown, _rule: ConfigEntryRule): ConfigValidationResult =>
    buildResult([], value)
}

/**
 * Validates a value against a config entry's rule.
 * Returns the validation result (with an optionally coerced value).
 */
export function validateAgainstEntry(
  entry: Pick<ConfigEntry, 'rule' | 'key'>,
  value: unknown
): ConfigValidationResult {
  const validator = VALIDATORS[entry.rule.kind] ?? VALIDATORS.any
  const result = validator(value, entry.rule)
  if (!result.valid && !result.value) {
    return result
  }
  return result
}

/** Convenience overload: validate a raw value against a rule */
export function validateValue(value: unknown, rule: ConfigEntryRule): ConfigValidationResult {
  const validator = VALIDATORS[rule.kind] ?? VALIDATORS.any
  return validator(value, rule)
}

// -----------------------------------------------------------------------------
// Runtime Config Validation (single-value helper)
// -----------------------------------------------------------------------------

/**
 * Validates a single runtime config update against the full config schema.
 * Used by the config manager before applying any `set` operation.
 */
export function validateRuntimeConfigUpdate(
  key: ConfigKey,
  value: unknown,
  getEntry: (key: ConfigKey) => Pick<ConfigEntry, 'rule' | 'key'> | null
): ConfigValidationResult {
  const entry = getEntry(key)
  if (!entry) {
    return buildResult([issue('UNKNOWN_KEY', `Unknown configuration key: ${key}`, 'error')], value)
  }
  return validateAgainstEntry(entry, value)
}


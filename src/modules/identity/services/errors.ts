/**
 * SOLO LEVELING - Identity Service Errors
 *
 * Domain-specific error types for the identity service layer.
 */

/** Base error for the identity service */
export class IdentityServiceError extends Error {
  /** Underlying cause (if any) */
  readonly cause?: unknown

  constructor(message: string, cause?: unknown) {
    super(message)
    this.name = 'IdentityServiceError'
    this.cause = cause
  }
}

/** Thrown when the identity document is missing or not loaded */
export class IdentityNotFoundError extends IdentityServiceError {
  constructor() {
    super('No identity document loaded')
    this.name = 'IdentityNotFoundError'
  }
}

/** Thrown when identity entry validation fails */
export class IdentityValidationError extends IdentityServiceError {
  /** Field-level validation errors */
  readonly fields: Record<string, string>

  constructor(fields: Record<string, string>) {
    super('Identity entry validation failed')
    this.name = 'IdentityValidationError'
    this.fields = fields
  }
}

/** Thrown when a referenced section does not exist */
export class IdentitySectionNotFoundError extends IdentityServiceError {
  /** Section id that was not found */
  readonly sectionId: string

  constructor(sectionId: string) {
    super(`Identity section not found: ${sectionId}`)
    this.name = 'IdentitySectionNotFoundError'
    this.sectionId = sectionId
  }
}

/** Thrown when a referenced entry does not exist */
export class IdentityEntryNotFoundError extends IdentityServiceError {
  /** Entry id that was not found */
  readonly entryId: string

  constructor(entryId: string) {
    super(`Identity entry not found: ${entryId}`)
    this.name = 'IdentityEntryNotFoundError'
    this.entryId = entryId
  }
}


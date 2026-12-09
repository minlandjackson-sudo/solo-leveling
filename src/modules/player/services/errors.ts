/**
 * SOLO LEVELING - Player Service Errors
 *
 * Domain-specific error types for the player service layer.
 */

/** Base error for the player service */
export class PlayerServiceError extends Error {
  /** Underlying cause (if any) */
  readonly cause?: unknown

  constructor(message: string, cause?: unknown) {
    super(message)
    this.name = 'PlayerServiceError'
    this.cause = cause
  }
}

/** Thrown when the player profile is missing or not loaded */
export class PlayerProfileNotFoundError extends PlayerServiceError {
  constructor() {
    super('No player profile loaded')
    this.name = 'PlayerProfileNotFoundError'
  }
}

/** Thrown when profile validation fails */
export class PlayerProfileValidationError extends PlayerServiceError {
  /** Field-level validation errors */
  readonly fields: Record<string, string>

  constructor(fields: Record<string, string>) {
    super('Player profile validation failed')
    this.name = 'PlayerProfileValidationError'
    this.fields = fields
  }
}


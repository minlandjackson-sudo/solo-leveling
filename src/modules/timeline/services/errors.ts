/**
 * SOLO LEVELING - Timeline Errors
 *
 * Domain-specific error classes for the timeline system.
 */

/** Base error for all timeline-related errors */
export class TimelineError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TimelineError'
  }
}

/** Thrown when a provider is already registered */
export class ProviderAlreadyRegisteredError extends TimelineError {
  constructor(providerId: string) {
    super(`Provider '${providerId}' is already registered`)
    this.name = 'ProviderAlreadyRegisteredError'
  }
}

/** Thrown when a provider is not found */
export class ProviderNotFoundError extends TimelineError {
  constructor(providerId: string) {
    super(`Provider '${providerId}' not found`)
    this.name = 'ProviderNotFoundError'
  }
}

/** Thrown when an event type is invalid */
export class InvalidEventTypeError extends TimelineError {
  constructor(eventType: string) {
    super(`Invalid event type '${eventType}'`)
    this.name = 'InvalidEventTypeError'
  }
}

/** Thrown when a filter is invalid */
export class InvalidFilterError extends TimelineError {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidFilterError'
  }
}

/**
 * SOLO LEVELING - Campaigns Domain Errors
 *
 * Domain-specific error classes for the Campaigns module.
 */

export class CampaignServiceError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message)
    this.name = 'CampaignServiceError'
    if (cause !== undefined) {
      this.cause = cause
    }
  }
}

export class CampaignNotFoundError extends Error {
  constructor(id: string) {
    super(`Campaign not found: ${id}`)
    this.name = 'CampaignNotFoundError'
  }
}

export class CampaignValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CampaignValidationError'
  }
}

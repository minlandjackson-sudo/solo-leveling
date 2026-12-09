/**
 * SOLO LEVELING - Identity Module Services Barrel
 *
 * Central export point for all identity-domain services.
 */

export { IdentityService, identityService } from './identity-service'
export { createEmptyDocument } from './identity-service'

export {
  IdentityServiceError,
  IdentityNotFoundError,
  IdentityValidationError,
  IdentitySectionNotFoundError,
  IdentityEntryNotFoundError
} from './errors'


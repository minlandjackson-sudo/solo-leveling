/**
 * SOLO LEVELING - Campaigns Module Barrel
 *
 * Central export point for the entire Campaigns module.
 * Consumers can import from this barrel or drill into specific
 * sub-modules (e.g., '@/modules/campaigns/types').
 *
 * @example
 * ```ts
 * import { useCampaigns, campaignService, CAMPAIGNS_ROUTES } from '@/modules/campaigns'
 * import type { Campaign, CampaignStatus } from '@/modules/campaigns'
 * ```
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
export {
  CAMPAIGN_DIFFICULTIES,
  CAMPAIGN_DIFFICULTY_MAP,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_SORT_LABELS,
  DEFAULT_CAMPAIGN_FILTER,
  DEFAULT_CAMPAIGN_PROGRESS
} from './constants'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
export type {
  Campaign,
  CampaignCreateInput,
  CampaignUpdateInput,
  CampaignFilter,
  CampaignFilterStatus,
  CampaignFilterDifficulty,
  CampaignProgress,
  CampaignState,
  CampaignStatus,
  CampaignDifficulty,
  CampaignSortKey,
  CampaignUpdateEvent
} from './types'

// -----------------------------------------------------------------------------
// Utils
// -----------------------------------------------------------------------------
export {
  isValidCampaignTitle,
  isValidCampaignDescription,
  isValidCampaignStatus,
  isValidCampaignDifficulty,
  isValidSearchQuery,
  validateCampaignInput,
  validateCampaignUpdate,
  isCampaignInputValid,
  getFirstCampaignError,
  CAMPAIGN_LIMITS
} from './utils'
export type { CampaignInputErrors } from './utils'

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export {
  CampaignService,
  campaignService,
  CampaignServiceError,
  CampaignNotFoundError,
  CampaignValidationError
} from './services'

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------
export { useCampaignsStore } from './store'
export type { CampaignsStore } from './store'

// -----------------------------------------------------------------------------
// Hooks
// -----------------------------------------------------------------------------
export { useCampaigns } from './hooks'

// -----------------------------------------------------------------------------
// Pages
// -----------------------------------------------------------------------------
export { CampaignsPage } from './pages'

// -----------------------------------------------------------------------------
// Routes
// -----------------------------------------------------------------------------
export {
  CAMPAIGNS_BASE_PATH,
  CAMPAIGNS_ROUTES,
  getCampaignsRoutes
} from './routes'
export type { RouteConfig } from './routes'

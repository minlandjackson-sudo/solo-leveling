/**
 * SOLO LEVELING - Campaigns Module Types
 *
 * Complete type system for the Campaigns module: campaign lifecycle
 * states, difficulty tiers, filter/sort options, progress tracking,
 * and event types for the reactive service/store pattern.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Enums & Literal Types
// -----------------------------------------------------------------------------

/** Campaign lifecycle status */
export type CampaignStatus = 'active' | 'paused' | 'completed' | 'archived'

/** Campaign difficulty tier */
export type CampaignDifficulty = 'easy' | 'normal' | 'hard' | 'extreme'

/** Filter status option */
export type CampaignFilterStatus = CampaignStatus | 'all'

/** Filter difficulty option */
export type CampaignFilterDifficulty = CampaignDifficulty | 'all'

/** Sort keys for campaign list */
export type CampaignSortKey = 'default' | 'title' | 'difficulty' | 'startDate' | 'status'

// -----------------------------------------------------------------------------
// Domain Types
// -----------------------------------------------------------------------------

/** A single campaign */
export interface Campaign {
  id: ID
  title: string
  description: string | null
  status: CampaignStatus
  difficulty: CampaignDifficulty
  startDate: ISODateString
  endDate: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString
}

/** Input for creating a new campaign */
export interface CampaignCreateInput {
  title: string
  description?: string | null
  status?: CampaignStatus
  difficulty?: CampaignDifficulty
  startDate?: ISODateString
  endDate?: ISODateString | null
}

/** Input for updating an existing campaign */
export interface CampaignUpdateInput {
  title?: string
  description?: string | null
  status?: CampaignStatus
  difficulty?: CampaignDifficulty
  startDate?: ISODateString
  endDate?: ISODateString | null
}

/** Active filter state */
export interface CampaignFilter {
  status: CampaignFilterStatus
  difficulty: CampaignFilterDifficulty
  searchQuery: string
}

// -----------------------------------------------------------------------------
// Progress & State
// -----------------------------------------------------------------------------

/** Progress breakdown by status */
export interface CampaignProgress {
  total: number
  active: number
  paused: number
  completed: number
  archived: number
}

/** Snapshot of all campaign state */
export interface CampaignState {
  campaigns: Campaign[]
  filter: CampaignFilter
  progress: CampaignProgress
  isLoading: boolean
  error: string | null
  hydrated: boolean
}

// -----------------------------------------------------------------------------
// Events
// -----------------------------------------------------------------------------

/** Event emitted by the campaign service when state changes */
export interface CampaignUpdateEvent {
  type: 'created' | 'updated' | 'deleted' | 'loaded' | 'reset'
  campaignId?: ID
  at: ISODateString
}

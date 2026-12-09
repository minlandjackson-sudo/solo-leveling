/**
 * Ascendant - Campaigns Module Constants
 *
 * Static configuration: difficulty metadata, default filter values,
 * and initial empty state shapes.
 */

import type { CampaignDifficulty, CampaignFilter, CampaignProgress } from '../types'

// -----------------------------------------------------------------------------
// Difficulty Metadata
// -----------------------------------------------------------------------------

export const CAMPAIGN_DIFFICULTIES: {
  id: CampaignDifficulty
  name: string
  description: string
  color: string
  order: number
}[] = [
  { id: 'easy', name: 'Easy', description: 'Relaxed pace, minimal pressure', color: '#22c55e', order: 1 },
  { id: 'normal', name: 'Normal', description: 'Standard difficulty, balanced challenge', color: '#3b82f6', order: 2 },
  { id: 'hard', name: 'Hard', description: 'Demanding, requires discipline', color: '#f59e0b', order: 3 },
  { id: 'extreme', name: 'Extreme', description: 'Only for the most committed', color: '#ef4444', order: 4 }
]

export const CAMPAIGN_DIFFICULTY_MAP = new Map(
  CAMPAIGN_DIFFICULTIES.map((d) => [d.id, d])
)

// -----------------------------------------------------------------------------
// Status Labels
// -----------------------------------------------------------------------------

export const CAMPAIGN_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  archived: 'Archived'
}

// -----------------------------------------------------------------------------
// Sort Labels
// -----------------------------------------------------------------------------

export const CAMPAIGN_SORT_LABELS: Record<string, string> = {
  default: 'Default',
  title: 'Title',
  difficulty: 'Difficulty',
  startDate: 'Start Date',
  status: 'Status'
}

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

export const DEFAULT_CAMPAIGN_FILTER: CampaignFilter = {
  status: 'all',
  difficulty: 'all',
  searchQuery: ''
}

export const DEFAULT_CAMPAIGN_PROGRESS: CampaignProgress = {
  total: 0,
  active: 0,
  paused: 0,
  completed: 0,
  archived: 0
}

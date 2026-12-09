/**
 * Ascendant - Database DTOs shared by the main process and the renderer.
 *
 * The main process owns the SQLite database. Everything that crosses the
 * IPC boundary is a plain JSON object described here, with dates as ISO
 * strings.
 */

export type CampaignStatus = 'active' | 'paused' | 'completed' | 'archived'
export type CampaignDifficulty = 'easy' | 'normal' | 'hard' | 'extreme'

export interface CampaignDTO {
  id: string
  title: string
  description: string | null
  status: CampaignStatus
  difficulty: CampaignDifficulty
  startDate: string
  endDate: string | null
  createdAt: string
  updatedAt: string
}

export interface CampaignCreateInput {
  title: string
  description?: string | null
  status?: CampaignStatus
  difficulty?: CampaignDifficulty
  startDate?: string
  endDate?: string | null
}

export type CampaignUpdateInput = Partial<CampaignCreateInput>

export interface CampaignQueryOptions {
  status?: CampaignStatus | 'all'
  difficulty?: CampaignDifficulty | 'all'
  startDateFrom?: string
  startDateTo?: string
  searchQuery?: string
  skip?: number
  take?: number
  orderBy?: 'createdAt' | 'startDate' | 'title'
  orderDirection?: 'asc' | 'desc'
}

export interface XPTransactionDTO {
  id: string
  amount: number
  source: { id: string; name: string; baseXP: number }
  reason?: string
  multiplier: number
  createdAt: string
}

export interface XPTransactionCreateInput {
  /** Keep the caller's id (so the renderer and database agree); generated if omitted */
  id?: string
  userId: string
  amount: number
  sourceId: string
  sourceName: string
  sourceBaseXP: number
  reason?: string
  multiplier?: number
  createdAt?: string
}

export interface XPTransactionQueryOptions {
  userId?: string
  sourceId?: string
  startDate?: string
  endDate?: string
  limit?: number
  skip?: number
}

export type XPPeriod = 'day' | 'week' | 'month'

export interface XPPeriodSummaryDTO {
  id: string
  label: string
  periodStart: string
  periodEnd: string
  totalXP: number
  transactionCount: number
  bySource: Record<string, number>
}

export interface XPPeriodSummaryCreateInput {
  userId: string
  period: XPPeriod
  periodStart: string
  periodEnd: string
  totalXP: number
  transactionCount: number
  bySource: Record<string, number>
}

export interface XPPeriodSummaryQueryOptions {
  userId?: string
  period?: XPPeriod
  startDate?: string
  endDate?: string
  limit?: number
  skip?: number
}

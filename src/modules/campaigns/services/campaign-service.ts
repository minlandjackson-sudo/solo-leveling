/**
 * SOLO LEVELING - Campaign Service
 *
 * The core service for the Campaigns System. Responsibilities:
 * - Maintains the in-memory campaign catalog.
 * - Provides full CRUD operations (create, read, update, delete).
 * - Filters and sorts campaigns by status, difficulty, and search query.
 * - Computes progress summaries (active, paused, completed, archived counts).
 * - Persists campaigns as JSON in the app's userData storage via the
 *   typed IPC bridge (window.soloLeveling.storage).
 * - Loads from SQLite on initialization to keep DB as the source of truth.
 * - Emits change events for the store/hooks/UI to react to.
 *
 * This is a singleton service class. Use the exported
 * `campaignService` instance.
 *
 * @example
 * ```ts
 * import { campaignService } from '@/modules/campaigns/services'
 *
 * await campaignService.ensureLoaded()
 * const all = campaignService.getAll()
 * campaignService.create({ title: 'Demon Castle Arc', difficulty: 'hard' })
 * ```
 */

import type { ID } from '@/types'
import type {
  Campaign,
  CampaignCreateInput,
  CampaignUpdateInput,
  CampaignFilter,
  CampaignProgress,
  CampaignState,
  CampaignUpdateEvent
} from '../types'
import { DEFAULT_CAMPAIGN_FILTER } from '../constants'
import {
  CampaignNotFoundError,
  CampaignValidationError,
  CampaignServiceError
} from './errors'
import {
  isValidCampaignTitle,
  isValidCampaignStatus,
  isValidCampaignDifficulty,
  validateCampaignInput,
  isCampaignInputValid,
  getFirstCampaignError
} from '../utils'

// -----------------------------------------------------------------------------
// Storage Keys
// -----------------------------------------------------------------------------

/** Storage namespace used for campaign data */
const STORAGE_NAMESPACE = 'userData' as const

/** File name for the campaigns JSON cache */
const CAMPAIGNS_FILE = 'campaigns.json'

/** Persisted shape for the campaign service */
interface PersistedCampaigns {
  campaigns: Campaign[]
  version: number
}

// -----------------------------------------------------------------------------
// Campaign Service
// -----------------------------------------------------------------------------

export class CampaignService {
  private campaigns: Map<ID, Campaign> = new Map()
  private loaded = false
  private listeners = new Set<(event: CampaignUpdateEvent) => void>()

  constructor() {}

  // ---------------------------------------------------------------------------
  // Catalog CRUD
  // ---------------------------------------------------------------------------

  /**
   * Registers or replaces a campaign in the in-memory catalog.
   */
  private upsertInMemory(campaign: Campaign): void {
    this.campaigns.set(campaign.id, campaign)
  }

  /**
   * Removes a campaign from the in-memory catalog.
   */
  private removeFromMemory(id: ID): boolean {
    return this.campaigns.delete(id)
  }

  /**
   * Returns all campaigns from the in-memory catalog.
   */
  getAll(): Campaign[] {
    return Array.from(this.campaigns.values())
  }

  /**
   * Returns a single campaign by id.
   */
  getById(id: ID): Campaign | undefined {
    return this.campaigns.get(id)
  }

  /**
   * Creates a new campaign, validates input, persists to DB and memory.
   */
  async create(input: CampaignCreateInput): Promise<Campaign> {
    const errors = validateCampaignInput(input)
    if (!isCampaignInputValid(errors)) {
      const message = getFirstCampaignError(errors)
      throw new CampaignValidationError(message ?? 'Invalid campaign input')
    }

    return withErrorHandling(async () => {
      let created: Campaign
      if (this.isDatabaseAvailable()) {
        created = await window.soloLeveling.database.query<Campaign>('campaign.create', {
          input: {
            title: input.title.trim(),
            description: input.description ?? null,
            status: input.status ?? 'active',
            difficulty: input.difficulty ?? 'normal',
            startDate: input.startDate,
            endDate: input.endDate ?? null
          }
        })
      } else {
        created = this.createLocalCampaign(input)
      }
      this.upsertInMemory(created)
      this.emit({ type: 'created', campaignId: created.id, at: new Date().toISOString() })
      return created
    }, 'CampaignService.create')
  }

  /**
   * Updates an existing campaign by id.
   */
  async update(id: ID, input: CampaignUpdateInput): Promise<Campaign> {
    const existing = this.campaigns.get(id)
    if (!existing) {
      throw new CampaignNotFoundError(id)
    }

    if (input.title !== undefined) {
      const titleError = isValidCampaignTitle(input.title)
      if (titleError) throw new CampaignValidationError(titleError)
    }
    if (input.status !== undefined) {
      const statusError = isValidCampaignStatus(input.status)
      if (statusError) throw new CampaignValidationError(statusError)
    }
    if (input.difficulty !== undefined) {
      const diffError = isValidCampaignDifficulty(input.difficulty)
      if (diffError) throw new CampaignValidationError(diffError)
    }

    return withErrorHandling(async () => {
      let updated: Campaign
      if (this.isDatabaseAvailable()) {
        updated = await window.soloLeveling.database.query<Campaign>('campaign.update', {
          id,
          input: {
            ...input,
            title: input.title !== undefined ? input.title.trim() : undefined
          }
        })
      } else {
        updated = this.updateLocalCampaign(id, input)
      }
      this.upsertInMemory(updated)
      this.emit({ type: 'updated', campaignId: id, at: new Date().toISOString() })
      return updated
    }, 'CampaignService.update')
  }

  /**
   * Deletes a campaign by id.
   */
  async delete(id: ID): Promise<Campaign> {
    const existing = this.campaigns.get(id)
    if (!existing) {
      throw new CampaignNotFoundError(id)
    }

    return withErrorHandling(async () => {
      if (this.isDatabaseAvailable()) {
        await window.soloLeveling.database.query<unknown>('campaign.delete', { id })
      }
      this.removeFromMemory(id)
      this.emit({ type: 'deleted', campaignId: id, at: new Date().toISOString() })
      return existing
    }, 'CampaignService.delete')
  }

  // ---------------------------------------------------------------------------
  // Filtering & Sorting
  // ---------------------------------------------------------------------------

  /**
   * Returns campaigns filtered and sorted according to the filter options.
   */
  getFiltered(filter: CampaignFilter): Campaign[] {
    let result = this.getAll()

    if (filter.status !== 'all') {
      result = result.filter((c) => c.status === filter.status)
    }
    if (filter.difficulty !== 'all') {
      result = result.filter((c) => c.difficulty === filter.difficulty)
    }
    if (filter.searchQuery.trim()) {
      const q = filter.searchQuery.trim().toLowerCase()
      result = result.filter((c) => c.title.toLowerCase().includes(q))
    }

    return result.sort((a, b) => {
      const da = new Date(a.startDate).getTime()
      const dbTime = new Date(b.startDate).getTime()
      return dbTime - da
    })
  }

  /**
   * Returns campaigns grouped by status.
   */
  getByStatus(status: string): Campaign[] {
    return this.getAll().filter((c) => c.status === status)
  }

  // ---------------------------------------------------------------------------
  // Progress
  // ---------------------------------------------------------------------------

  /**
   * Computes the progress summary across all campaigns.
   */
  getProgress(): CampaignProgress {
    const all = this.getAll()
    return {
      total: all.length,
      active: all.filter((c) => c.status === 'active').length,
      paused: all.filter((c) => c.status === 'paused').length,
      completed: all.filter((c) => c.status === 'completed').length,
      archived: all.filter((c) => c.status === 'archived').length
    }
  }

  // ---------------------------------------------------------------------------
  // State Snapshot
  // ---------------------------------------------------------------------------

  /**
   * Returns the full campaign state snapshot.
   */
  getState(filter: CampaignFilter = DEFAULT_CAMPAIGN_FILTER): CampaignState {
    return {
      campaigns: this.getFiltered(filter),
      filter,
      progress: this.getProgress(),
      isLoading: false,
      error: null,
      hydrated: this.loaded
    }
  }

  // ---------------------------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------------------------

  /**
   * Checks whether the storage IPC bridge is available.
   */
  private isStorageAvailable(): boolean {
    return typeof window !== 'undefined' && Boolean(window.soloLeveling?.storage)
  }

  /**
   * Checks whether the database IPC bridge is available.
   */
  private isDatabaseAvailable(): boolean {
    return typeof window !== 'undefined' && Boolean(window.soloLeveling?.database)
  }

  /**
   * Builds a campaign locally (without the database) so the UI stays usable
   * even when the main-process database bridge is unavailable.
   */
  private createLocalCampaign(input: CampaignCreateInput): Campaign {
    const now = new Date().toISOString()
    const localId =
      typeof crypto?.randomUUID === 'function'
        ? crypto.randomUUID()
        : `local-${Date.now()}`
    return {
      id: localId,
      title: input.title.trim(),
      description: input.description ?? null,
      status: input.status ?? 'active',
      difficulty: input.difficulty ?? 'normal',
      startDate: input.startDate ?? now,
      endDate: input.endDate ?? null,
      createdAt: now,
      updatedAt: now
    } as unknown as Campaign
  }

  /**
   * Applies a partial update to a locally-built campaign.
   */
  private updateLocalCampaign(id: ID, input: CampaignUpdateInput): Campaign {
    const existing = this.getById(id)
    const now = new Date().toISOString()
    return {
      id,
      title: (input.title ?? existing?.title ?? '').trim(),
      description:
        input.description !== undefined
          ? input.description
          : (existing?.description ?? null),
      status: input.status ?? existing?.status ?? 'active',
      difficulty: input.difficulty ?? existing?.difficulty ?? 'normal',
      startDate: input.startDate ?? existing?.startDate ?? now,
      endDate:
        input.endDate !== undefined ? input.endDate : (existing?.endDate ?? null),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now
    } as unknown as Campaign
  }

  /**
   * Loads campaigns from SQLite and restores in-memory state.
   * No-op when storage is unavailable.
   */
  async load(): Promise<CampaignState> {
    if (!this.isDatabaseAvailable()) {
      this.loaded = true
      return this.getState()
    }

    try {
      const dbCampaigns = await window.soloLeveling.database.query<Campaign[]>(
        'campaign.list',
        { options: { take: 1000 } }
      )
      this.campaigns.clear()
      for (const c of dbCampaigns) {
        this.campaigns.set(c.id, c as Campaign)
      }
    } catch (error) {
      console.error('[CampaignService] Failed to load from database:', error)
      throw new CampaignServiceError('Failed to load campaigns from database', error)
    } finally {
      this.loaded = true
    }

    this.emit({ type: 'loaded', at: new Date().toISOString() })
    return this.getState()
  }

  /**
   * Ensures the service is loaded at least once (idempotent).
   */
  async ensureLoaded(): Promise<CampaignState> {
    if (this.loaded) return this.getState()
    return this.load()
  }

  /**
   * Persists the current campaigns to JSON storage.
   */
  async persist(): Promise<void> {
    if (!this.isStorageAvailable()) return
    try {
      const payload: PersistedCampaigns = {
        campaigns: this.getAll(),
        version: 1
      }
      await window.soloLeveling.storage.writeJson(
        STORAGE_NAMESPACE,
        payload,
        'campaigns',
        CAMPAIGNS_FILE
      )
    } catch (error) {
      console.error('[CampaignService] Failed to persist campaigns:', error)
      throw new CampaignServiceError('Failed to save campaigns', error)
    }
  }

  /**
   * Resets all campaigns (deletes all from DB and clears memory).
   */
  async reset(): Promise<CampaignState> {
    try {
      const all = this.getAll()
      const ids = all.map((c) => c.id)
      if (ids.length > 0 && this.isDatabaseAvailable()) {
        await window.soloLeveling.database.query<number>('campaign.deleteMany', { ids })
      }
      this.campaigns.clear()
    } catch (error) {
      console.error('[CampaignService] Failed to reset campaigns:', error)
      throw new CampaignServiceError('Failed to reset campaigns', error)
    }
    this.emit({ type: 'reset', at: new Date().toISOString() })
    return this.getState()
  }

  // ---------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------

  /**
   * Subscribes to campaign change events.
   * Returns an unsubscribe function.
   */
  onUpdate(callback: (event: CampaignUpdateEvent) => void): () => void {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }

  /**
   * Emits a campaign change event to all listeners.
   */
  private emit(event: CampaignUpdateEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('[CampaignService] Listener error:', error)
      }
    })
  }
}

// -----------------------------------------------------------------------------
// Helper: wrap async operations with error handling
// -----------------------------------------------------------------------------

function withErrorHandling<T>(
  fn: () => Promise<T>,
  context: string
): Promise<T> {
  return fn().catch((error) => {
    console.error(`[CampaignService] ${context}:`, error)
    throw new CampaignServiceError(
      `Operation failed: ${context}`,
      error
    )
  })
}

// -----------------------------------------------------------------------------
// Singleton Instance
// -----------------------------------------------------------------------------

export const campaignService = new CampaignService()

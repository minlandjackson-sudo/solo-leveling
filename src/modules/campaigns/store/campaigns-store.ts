/**
 * SOLO LEVELING - Campaigns Store
 *
 * Zustand store managing the Campaigns System state. Orchestrates
 * the campaign catalog, filter state, progress tracking, and
 * persistence through the `CampaignService`.
 *
 * This store is the single source of truth for the currently loaded
 * campaigns in the React tree.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ID } from '@/types'
import type {
  Campaign,
  CampaignCreateInput,
  CampaignUpdateInput,
  CampaignFilter,
  CampaignFilterStatus,
  CampaignFilterDifficulty,
  CampaignProgress,
  CampaignUpdateEvent
} from '../types'
import { campaignService } from '../services'
import { DEFAULT_CAMPAIGN_FILTER } from '../constants'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface CampaignsState {
  /** All campaigns */
  campaigns: Campaign[]
  /** Active filter */
  filter: CampaignFilter
  /** Computed progress */
  progress: CampaignProgress
  /** Search query */
  searchQuery: string
  /** Active status filter */
  activeStatus: CampaignFilterStatus
  /** Active difficulty filter */
  activeDifficulty: CampaignFilterDifficulty
  /** Loading state */
  isLoading: boolean
  /** Error message from the last operation */
  error: string | null
  /** Whether the store has been initialized */
  hydrated: boolean
}

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

interface CampaignsActions {
  /** Load campaigns from the service (idempotent) */
  loadCampaigns: () => Promise<void>
  /** Create a new campaign */
  createCampaign: (input: CampaignCreateInput) => Promise<Campaign>
  /** Update an existing campaign */
  updateCampaign: (id: ID, input: CampaignUpdateInput) => Promise<Campaign>
  /** Delete a campaign */
  deleteCampaign: (id: ID) => Promise<Campaign>
  /** Set the search query */
  setSearchQuery: (query: string) => void
  /** Set the active status filter */
  setActiveStatus: (status: CampaignFilterStatus) => void
  /** Set the active difficulty filter */
  setActiveDifficulty: (difficulty: CampaignFilterDifficulty) => void
  /** Reset all filters to defaults */
  resetFilters: () => void
  /** Set loading state */
  setLoading: (isLoading: boolean) => void
  /** Set error state */
  setError: (error: string | null) => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
  /** Subscribe to campaign update events */
  onUpdate: (callback: (event: CampaignUpdateEvent) => void) => () => void
  /** Reset the store to its initial state */
  reset: () => void
}

export type CampaignsStore = CampaignsState & CampaignsActions

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState: CampaignsState = {
  campaigns: [],
  filter: DEFAULT_CAMPAIGN_FILTER,
  progress: { total: 0, active: 0, paused: 0, completed: 0, archived: 0 },
  searchQuery: '',
  activeStatus: 'all',
  activeDifficulty: 'all',
  isLoading: false,
  error: null,
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useCampaignsStore = create<CampaignsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      loadCampaigns: async () => {
        set({ isLoading: true, error: null })
        try {
          const state = await campaignService.ensureLoaded()
          set({
            campaigns: state.campaigns,
            progress: state.progress,
            isLoading: false,
            hydrated: true
          })
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to load campaigns'
          set({ error: message, isLoading: false, hydrated: true })
        }
      },

      createCampaign: async (input) => {
        set({ isLoading: true, error: null })
        try {
          const created = await campaignService.create(input)
          const state = campaignService.getState(get().filter)
          set({
            campaigns: state.campaigns,
            progress: state.progress,
            isLoading: false
          })
          return created
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to create campaign'
          set({ error: message, isLoading: false })
          throw error
        }
      },

      updateCampaign: async (id, input) => {
        set({ isLoading: true, error: null })
        try {
          const updated = await campaignService.update(id, input)
          const state = campaignService.getState(get().filter)
          set({
            campaigns: state.campaigns,
            progress: state.progress,
            isLoading: false
          })
          return updated
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to update campaign'
          set({ error: message, isLoading: false })
          throw error
        }
      },

      deleteCampaign: async (id) => {
        set({ isLoading: true, error: null })
        try {
          const deleted = await campaignService.delete(id)
          const state = campaignService.getState(get().filter)
          set({
            campaigns: state.campaigns,
            progress: state.progress,
            isLoading: false
          })
          return deleted
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to delete campaign'
          set({ error: message, isLoading: false })
          throw error
        }
      },

      setSearchQuery: (query) => {
        set({ searchQuery: query })
      },

      setActiveStatus: (status) => {
        set({ activeStatus: status })
      },

      setActiveDifficulty: (difficulty) => {
        set({ activeDifficulty: difficulty })
      },

      resetFilters: () => {
        set({
          searchQuery: '',
          activeStatus: 'all',
          activeDifficulty: 'all',
          filter: DEFAULT_CAMPAIGN_FILTER
        })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      setError: (error) => {
        set({ error })
      },

      setHydrated: (hydrated) => {
        set({ hydrated })
      },

      onUpdate: (callback) => {
        return campaignService.onUpdate(callback)
      },

      reset: () => {
        set({ ...initialState })
      }
    }),
    {
      name: 'solo-leveling-campaigns-store',
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        activeStatus: state.activeStatus,
        activeDifficulty: state.activeDifficulty
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (!state) return
          const store = state as unknown as Partial<CampaignsState>
          if (!store.hydrated) {
            useCampaignsStore.getState().loadCampaigns().catch(console.error)
          }
        }
      }
    }
  )
)

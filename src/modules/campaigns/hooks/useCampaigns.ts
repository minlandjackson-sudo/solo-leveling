/**
 * SOLO LEVELING - useCampaigns Hook
 *
 * Composable hook exposing the Campaigns System to React components:
 * campaigns list, filters, progress, and all mutations. Automatically
 * hydrates the campaigns on first mount.
 *
 * @example
 * ```tsx
 * const {
 *   campaigns, filteredCampaigns, progress, isLoading,
 *   createCampaign, updateCampaign, deleteCampaign,
 *   setSearchQuery, setActiveStatus, setActiveDifficulty
 * } = useCampaigns()
 * ```
 */

import { useCallback, useEffect } from 'react'
import { useCampaignsStore } from '../store'
import type { CampaignFilterStatus, CampaignFilterDifficulty } from '../types'
import { campaignService } from '../services'

export function useCampaigns() {
  const campaigns = useCampaignsStore((s) => s.campaigns)
  const progress = useCampaignsStore((s) => s.progress)
  const searchQuery = useCampaignsStore((s) => s.searchQuery)
  const activeStatus = useCampaignsStore((s) => s.activeStatus)
  const activeDifficulty = useCampaignsStore((s) => s.activeDifficulty)
  const isLoading = useCampaignsStore((s) => s.isLoading)
  const error = useCampaignsStore((s) => s.error)
  const hydrated = useCampaignsStore((s) => s.hydrated)

  const loadCampaigns = useCampaignsStore((s) => s.loadCampaigns)
  const createCampaign = useCampaignsStore((s) => s.createCampaign)
  const updateCampaign = useCampaignsStore((s) => s.updateCampaign)
  const deleteCampaign = useCampaignsStore((s) => s.deleteCampaign)
  const setSearchQuery = useCampaignsStore((s) => s.setSearchQuery)
  const setActiveStatus = useCampaignsStore((s) => s.setActiveStatus)
  const setActiveDifficulty = useCampaignsStore((s) => s.setActiveDifficulty)
  const resetFilters = useCampaignsStore((s) => s.resetFilters)
  const setError = useCampaignsStore((s) => s.setError)
  const setHydrated = useCampaignsStore((s) => s.setHydrated)

  // Hydrate on first mount
  useEffect(() => {
    if (!hydrated) {
      loadCampaigns()
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Failed to load campaigns')
        })
        .finally(() => setHydrated(true))
    }
  }, [hydrated, loadCampaigns, setError, setHydrated])

  // Build effective filter from store state
  const effectiveFilter = { status: activeStatus, difficulty: activeDifficulty, searchQuery }

  // Filtered campaigns derived from service
  const filteredCampaigns = campaignService.getFiltered(effectiveFilter)

  const isFiltering = searchQuery.trim().length > 0 || activeStatus !== 'all' || activeDifficulty !== 'all'

  // Convenience helpers
  const getCampaign = useCallback(
    (id: string) => campaigns.find((c) => c.id === id),
    [campaigns]
  )

  const isActive = useCallback(
    (id: string) => getCampaign(id)?.status === 'active',
    [getCampaign]
  )

  const isCompleted = useCallback(
    (id: string) => getCampaign(id)?.status === 'completed',
    [getCampaign]
  )

  return {
    campaigns,
    filteredCampaigns,
    progress,
    searchQuery,
    activeStatus,
    activeDifficulty,
    isFiltering,
    isLoading,
    error,
    hydrated,
    getCampaign,
    isActive,
    isCompleted,
    loadCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    setSearchQuery,
    setActiveStatus,
    setActiveDifficulty,
    resetFilters
  }
}

/**
 * SOLO LEVELING - CampaignsPage
 *
 * Main campaigns page: overview stats, toolbar (search/filter), and
 * campaign list/cards. Hydrates campaigns on mount.
 *
 * Route: /campaigns
 */

import type { FC } from 'react'
import { useState } from 'react'
import { useCampaigns } from '../hooks'
import { CAMPAIGN_DIFFICULTIES, CAMPAIGN_DIFFICULTY_MAP, CAMPAIGN_STATUS_LABELS } from '../constants'
import type { Campaign, CampaignStatus, CampaignDifficulty } from '../types'

function CampaignCard({ campaign, onDelete }: { campaign: Campaign; onDelete: (id: string) => void }) {
  const difficultyInfo = CAMPAIGN_DIFFICULTY_MAP.get(campaign.difficulty)
  const statusLabel = CAMPAIGN_STATUS_LABELS[campaign.status] ?? campaign.status

  const statusColor: Record<string, string> = {
    active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    paused: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    completed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    archived: 'bg-muted text-muted-foreground border-border'
  }

  return (
    <div className="group relative rounded-lg border border-border bg-card p-5 transition-all hover:shadow-md hover:border-primary/20">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate" title={campaign.title}>
            {campaign.title}
          </h3>
          {campaign.description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {campaign.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusColor[campaign.status] ?? statusColor.archived}`}>
              {statusLabel}
            </span>
            {difficultyInfo && (
              <span
                className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium"
                style={{
                  color: difficultyInfo.color,
                  borderColor: `${difficultyInfo.color}33`,
                  backgroundColor: `${difficultyInfo.color}15`
                }}
              >
                {difficultyInfo.name}
              </span>
            )}
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            Started: {new Date(campaign.startDate).toLocaleDateString()}
            {campaign.endDate && ` · Ended: ${new Date(campaign.endDate).toLocaleDateString()}`}
          </div>
        </div>
        <button
          onClick={() => onDelete(campaign.id)}
          className="shrink-0 rounded-md p-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
          title="Delete campaign"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  )
}

const CampaignsPage: FC = () => {
  const {
    campaigns,
    filteredCampaigns,
    progress,
    searchQuery,
    activeStatus,
    activeDifficulty,
    isFiltering,
    isLoading,
    error,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    setSearchQuery,
    setActiveStatus,
    setActiveDifficulty,
    resetFilters
  } = useCampaigns()

  const [showForm, setShowForm] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formDifficulty, setFormDifficulty] = useState<CampaignDifficulty>('normal')
  const [formError, setFormError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const totalCampaigns = campaigns.length

  const handleCreate = async () => {
    setFormError(null)
    try {
      if (editingId) {
        await updateCampaign(editingId, {
          title: formTitle,
          description: formDescription || null,
          difficulty: formDifficulty
        })
        setEditingId(null)
      } else {
        await createCampaign({
          title: formTitle,
          description: formDescription || null,
          difficulty: formDifficulty
        })
      }
      setFormTitle('')
      setFormDescription('')
      setFormDifficulty('normal')
      setShowForm(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Operation failed')
    }
  }

  const startEdit = (campaign: Campaign) => {
    setEditingId(campaign.id)
    setFormTitle(campaign.title)
    setFormDescription(campaign.description ?? '')
    setFormDifficulty(campaign.difficulty)
    setShowForm(true)
    setFormError(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return
    try {
      await deleteCampaign(id)
    } catch (err) {
      console.error('Failed to delete campaign:', err)
    }
  }

  if (isLoading && totalCampaigns === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Loading campaigns...
      </div>
    )
  }

  if (error && totalCampaigns === 0) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        Failed to load campaigns: {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your narrative campaigns and quest arcs.
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm)
            setEditingId(null)
            setFormTitle('')
            setFormDescription('')
            setFormDifficulty('normal')
            setFormError(null)
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" /><path d="M12 5v14" />
          </svg>
          New Campaign
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { label: 'Total', value: progress.total, color: 'text-foreground' },
          { label: 'Active', value: progress.active, color: 'text-emerald-500' },
          { label: 'Paused', value: progress.paused, color: 'text-amber-500' },
          { label: 'Completed', value: progress.completed, color: 'text-blue-500' },
          { label: 'Archived', value: progress.archived, color: 'text-muted-foreground' }
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-4">
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
          <h3 className="font-semibold text-foreground">{editingId ? 'Edit Campaign' : 'New Campaign'}</h3>
          {formError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {formError}
            </div>
          )}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Title</label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Campaign title"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Description</label>
              <textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Optional description"
                rows={3}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Difficulty</label>
              <select
                value={formDifficulty}
                onChange={(e) => setFormDifficulty(e.target.value as CampaignDifficulty)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {CAMPAIGN_DIFFICULTIES.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {editingId ? 'Save Changes' : 'Create Campaign'}
            </button>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
                setFormError(null)
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search campaigns..."
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <select
            value={activeStatus}
            onChange={(e) => setActiveStatus(e.target.value as CampaignStatus | 'all')}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={activeDifficulty}
            onChange={(e) => setActiveDifficulty(e.target.value as CampaignDifficulty | 'all')}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">All Difficulties</option>
            {CAMPAIGN_DIFFICULTIES.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          {isFiltering && (
            <button
              onClick={resetFilters}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Campaign List */}
      {filteredCampaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="text-4xl mb-3">📜</div>
          <h3 className="text-lg font-semibold text-foreground">No campaigns found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {isFiltering
              ? 'Try adjusting your filters or search query.'
              : 'Create your first campaign to begin your journey.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredCampaigns.map((campaign) => (
            <div key={campaign.id} className="group relative">
              <CampaignCard campaign={campaign} onDelete={handleDelete} />
              <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => startEdit(campaign)}
                  className="rounded-md p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  title="Edit campaign"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CampaignsPage

/**
 * SOLO LEVELING - Player Timeline Provider
 *
 * Contributes player-related events to the timeline system.
 * Converts existing player module events (level ups, rank ups,
 * milestones, prestige) into timeline records.
 *
 * This provider automatically registers itself with the timeline manager
 * when imported.
 *
 * @example
 * ```ts
 * import { playerTimelineProvider } from '@/modules/timeline/providers'
 * // Already registered on import
 * ```
 */

import type { TimelineProvider, TimelineEvent, TimelineFilter } from '../types'
import { timelineManager } from '../services'
import { xpManager } from '@/modules/player/services'
import { levelingService } from '@/modules/player/services'
import type { LevelUpEvent, MilestoneCheckResult, PrestigeEvent } from '@/modules/player/types'
import { getPlayerRank } from '@/modules/player/utils'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

const levelHistoryEvents: TimelineEvent[] = []
const milestoneEvents: TimelineEvent[] = []
const prestigeEvents: TimelineEvent[] = []

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function toTimelineEvent(
  type: TimelineEvent['type'],
  title: string,
  description?: string,
  timestamp = new Date().toISOString(),
  icon?: string,
  color?: string,
  metadata?: Record<string, unknown>
): TimelineEvent {
  return {
    id: `player-timeline-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    type,
    title,
    description,
    timestamp,
    icon,
    color,
    metadata,
    source: 'player'
  }
}

// -----------------------------------------------------------------------------
// Player Timeline Provider
// -----------------------------------------------------------------------------

export const playerTimelineProvider: TimelineProvider = {
  id: 'player',
  name: 'Player',
  description: 'Player progression events including level ups, rank ups, milestones, and prestige',

  getEvents(filter: TimelineFilter = {}): TimelineEvent[] {
    let results = [...levelHistoryEvents, ...milestoneEvents, ...prestigeEvents]

    if (filter.types && filter.types.length > 0) {
      results = results.filter((e) => filter.types!.includes(e.type))
    }

    if (filter.sources && filter.sources.length > 0) {
      results = results.filter((e) => filter.sources!.includes(e.source))
    }

    if (filter.startDate) {
      const start = new Date(filter.startDate).getTime()
      results = results.filter((e) => new Date(e.timestamp).getTime() >= start)
    }

    if (filter.endDate) {
      const end = new Date(filter.endDate).getTime()
      results = results.filter((e) => new Date(e.timestamp).getTime() <= end)
    }

    if (filter.search) {
      const query = filter.search.trim().toLowerCase()
      results = results.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.description?.toLowerCase().includes(query) ||
          e.type.toLowerCase().includes(query)
      )
    }

    return results.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  },

  onEvent(callback: (event: TimelineEvent) => void): () => void {
    return timelineManager.onEvent(callback)
  }
}

// -----------------------------------------------------------------------------
// Event Listeners
// -----------------------------------------------------------------------------

function setupListeners(): void {
  xpManager.onLevelUp((event: LevelUpEvent) => {
    const prevRank = getPlayerRank(event.previousLevel)
    const newRank = getPlayerRank(event.newLevel)
    const rankChanged = prevRank && newRank && prevRank.id !== newRank.id

    const timelineEvent = toTimelineEvent(
      'level_up',
      `Level ${event.previousLevel} → ${event.newLevel}`,
      event.reachedMaxLevel ? 'Maximum level reached!' : undefined,
      event.at,
      'Zap',
      newRank?.rankColor,
      { previousLevel: event.previousLevel, newLevel: event.newLevel, levelsGained: event.levelsGained }
    )

    levelHistoryEvents.push(timelineEvent)
    timelineManager.recordEvent(timelineEvent)

    if (rankChanged && newRank) {
      currentRankId = newRank.id
      const rankEvent = toTimelineEvent(
        'rank_up',
        `Promoted to ${newRank.name}`,
        `Rank increased from ${prevRank?.name ?? 'Unknown'} to ${newRank.name}`,
        event.at,
        'Crown',
        newRank.rankColor,
        { previousRank: prevRank?.id, newRank: newRank.id, previousRankName: prevRank?.name, newRankName: newRank.name }
      )
      levelHistoryEvents.push(rankEvent)
      timelineManager.recordEvent(rankEvent)
    }
  })

  levelingService.onMilestoneUnlocked((result: MilestoneCheckResult) => {
    if (!result.newlyUnlocked) return

    const milestone = result.milestone
    const event = toTimelineEvent(
      'achievement',
      milestone.name,
      milestone.description,
      new Date().toISOString(),
      'Trophy',
      '45 93% 47%',
      { milestoneId: milestone.id, reward: milestone.reward }
    )

    milestoneEvents.push(event)
    timelineManager.recordEvent(event)
  })

  levelingService.onPrestige((event: PrestigeEvent) => {
    const prestigeEvent = toTimelineEvent(
      'important_event',
      `Prestige Level ${event.newPrestigeLevel}`,
      `Prestiged from level ${event.previousPrestigeLevel} with ${(event.bonusMultiplier * 100 - 100).toFixed(0)}% bonus`,
      event.at,
      'Star',
      '45 100% 50%',
      { previousPrestigeLevel: event.previousPrestigeLevel, newPrestigeLevel: event.newPrestigeLevel, bonusMultiplier: event.bonusMultiplier, xpReset: event.xpReset }
    )

    prestigeEvents.push(prestigeEvent)
    timelineManager.recordEvent(prestigeEvent)
  })
}

// -----------------------------------------------------------------------------
// Initialization
// -----------------------------------------------------------------------------

setupListeners()

// Register the player provider with the timeline manager
timelineManager.registerProvider(playerTimelineProvider)

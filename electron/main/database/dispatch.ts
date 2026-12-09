/**
 * Ascendant - Whitelisted database operations exposed over IPC.
 *
 * The renderer calls `database:query` with an operation name and a payload.
 * Only the operations listed here exist; anything else is rejected.
 */

import type {
  CampaignCreateInput,
  CampaignQueryOptions,
  CampaignUpdateInput,
  XPPeriodSummaryCreateInput,
  XPPeriodSummaryQueryOptions,
  XPTransactionCreateInput,
  XPTransactionQueryOptions
} from '../../../shared/database'
import type {
  FocusStartInput,
  HabitCreateInput,
  JournalSaveInput,
  QuestCreateInput,
  QuestUpdateInput
} from '../../../shared/core/types'
import { LOCAL_USER_ID } from '../../../shared/core/rules'
import { focusService } from '../core/focus'
import { habitService } from '../core/habits'
import { journalService } from '../core/journal'
import { questService } from '../core/quests'
import { runRollover } from '../core/rollover'
import { ValidationError } from './errors'
import { campaignRepository } from './repositories/campaigns'
import { xpPeriodSummaryRepository, xpTransactionRepository } from './repositories/xp'

interface Payload {
  id?: string
  ids?: string[]
  userId?: string
  limit?: number
  options?: unknown
  input?: unknown
}

function requireString(value: unknown, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new ValidationError(`Missing required argument: '${name}'`)
  }
  return value
}

type Handler = (payload: Payload) => unknown

const OPERATIONS: Record<string, Handler> = {
  // Campaigns
  'campaign.list': (p) => campaignRepository.list((p.options ?? {}) as CampaignQueryOptions),
  'campaign.count': (p) => campaignRepository.count((p.options ?? {}) as CampaignQueryOptions),
  'campaign.get': (p) => campaignRepository.get(requireString(p.id, 'id')),
  'campaign.create': (p) => campaignRepository.create(p.input as CampaignCreateInput),
  'campaign.update': (p) =>
    campaignRepository.update(requireString(p.id, 'id'), (p.input ?? {}) as CampaignUpdateInput),
  'campaign.delete': (p) => campaignRepository.delete(requireString(p.id, 'id')),
  'campaign.deleteMany': (p) => {
    if (!Array.isArray(p.ids) || p.ids.some((id) => typeof id !== 'string')) {
      throw new ValidationError("Missing required argument: 'ids'")
    }
    return campaignRepository.deleteMany(p.ids)
  },

  // XP transactions
  'xp.list': (p) => xpTransactionRepository.list((p.options ?? {}) as XPTransactionQueryOptions),
  'xp.recent': (p) => xpTransactionRepository.recent(requireString(p.userId, 'userId'), p.limit),
  'xp.create': (p) => xpTransactionRepository.create(p.input as XPTransactionCreateInput),
  'xp.importMany': (p) => {
    if (!Array.isArray(p.input)) throw new ValidationError("Missing required argument: 'input'")
    return xpTransactionRepository.importMany(p.input as XPTransactionCreateInput[])
  },
  'xp.all': () => xpTransactionRepository.list({ userId: LOCAL_USER_ID }),
  'xp.count': (p) => xpTransactionRepository.count(requireString(p.userId, 'userId')),
  'xp.deleteAll': (p) => xpTransactionRepository.deleteAllForUser(requireString(p.userId, 'userId')),

  // Core loop: daily rollover
  'core.rollover': () => runRollover(),

  // Quests
  'quest.board': () => questService.board(),
  'quest.create': (p) => questService.create(p.input as QuestCreateInput),
  'quest.update': (p) => questService.update(requireString(p.id, 'id'), (p.input ?? {}) as QuestUpdateInput),
  'quest.archive': (p) => questService.archive(requireString(p.id, 'id')),
  'quest.delete': (p) => questService.delete(requireString(p.id, 'id')),
  'quest.complete': (p) => questService.complete(p.input as Parameters<typeof questService.complete>[0]),

  // Habits
  'habit.list': () => habitService.list(),
  'habit.create': (p) => habitService.create(p.input as HabitCreateInput),
  'habit.update': (p) => habitService.update(requireString(p.id, 'id'), (p.input ?? {}) as Partial<HabitCreateInput>),
  'habit.archive': (p) => habitService.archive(requireString(p.id, 'id')),
  'habit.delete': (p) => habitService.delete(requireString(p.id, 'id')),
  'habit.checkIn': (p) => habitService.checkIn(p.input as Parameters<typeof habitService.checkIn>[0]),

  // Focus sessions
  'focus.start': (p) => focusService.start(p.input as FocusStartInput),
  'focus.finish': (p) => focusService.finish(p.input as Parameters<typeof focusService.finish>[0]),
  'focus.abandon': (p) => focusService.abandon(p.input as Parameters<typeof focusService.abandon>[0]),
  'focus.summary': () => focusService.summary(),
  'focus.get': (p) => focusService.get(requireString(p.id, 'id')),

  // Journal
  'journal.list': (p) => journalService.list({ limit: p.limit }),
  'journal.save': (p) => journalService.save(p.input as JournalSaveInput),
  'journal.delete': (p) => journalService.delete(requireString(p.id, 'id')),

  // XP period summaries
  'xp.summaries': (p) =>
    xpPeriodSummaryRepository.list((p.options ?? {}) as XPPeriodSummaryQueryOptions),
  'xp.summary.upsert': (p) =>
    xpPeriodSummaryRepository.upsert(p.input as XPPeriodSummaryCreateInput)
}

export function handleDatabaseQuery(operation: unknown, args: unknown): unknown {
  const name = requireString(operation, 'operation')
  const handler = Object.prototype.hasOwnProperty.call(OPERATIONS, name)
    ? OPERATIONS[name]
    : undefined
  if (!handler) throw new ValidationError(`Unknown database operation: ${name}`)
  return handler((args ?? {}) as Payload)
}

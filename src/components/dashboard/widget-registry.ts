/**
 * Ascendant - Dashboard widget registry: title, width and component per widget.
 */

import type { ComponentType } from 'react'
import type { WidgetId } from '@/store/appearance-store'
import {
  AchievementsWidget,
  ActivityWidget,
  CampaignsWidget,
  JumpWidget,
  LevelWidget,
  ProfileWidget,
  RankWidget,
  XPWidget
} from './widgets'
import { FocusWidget, HabitsWidget, TodayWidget } from './core-widgets'

export interface WidgetDefinition {
  title: string
  /** Columns on the 4-column grid */
  span: 1 | 2
  component: ComponentType
}

export const WIDGETS: Record<WidgetId, WidgetDefinition> = {
  today: { title: "Today's quests", span: 2, component: TodayWidget },
  habits: { title: 'Habits', span: 1, component: HabitsWidget },
  focus: { title: 'Focus', span: 1, component: FocusWidget },
  level: { title: 'Level', span: 2, component: LevelWidget },
  rank: { title: 'Rank', span: 1, component: RankWidget },
  xp: { title: 'XP earned', span: 1, component: XPWidget },
  activity: { title: 'Recent activity', span: 2, component: ActivityWidget },
  achievements: { title: 'Achievements', span: 1, component: AchievementsWidget },
  campaigns: { title: 'Campaigns', span: 1, component: CampaignsWidget },
  profile: { title: 'Character', span: 2, component: ProfileWidget },
  jump: { title: 'Jump to', span: 2, component: JumpWidget }
}

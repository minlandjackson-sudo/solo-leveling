/**
 * Ascendant - Player Leveling Constants
 *
 * Static configuration for the player leveling system.
 * Level thresholds, rank tiers (E → Ascendant), and class tiers.
 *
 * All rank colors are defined in HSL format (without the hsl() wrapper)
 * to match the theme system. Never hardcode UI colors — everything
 * comes from this configuration.
 *
 * The XP curve base values are sourced from the global XP_CONFIG
 * in `@/config/app.config` to keep a single source of truth.
 */

import { XP_CONFIG } from '@/config/app.config'
import type { PlayerRank } from '@/modules/player/types'

// -----------------------------------------------------------------------------
// Leveling
// -----------------------------------------------------------------------------

/** Maximum level a player can reach */
export const MAX_LEVEL = XP_CONFIG.levelCap

/** XP curve growth factor (exponential) */
export const XP_CURVE = XP_CONFIG.xpCurve

/** Base XP required to advance from level 1 → 2 */
export const BASE_XP = XP_CONFIG.baseXP

// -----------------------------------------------------------------------------
// Player Ranks (E → Ascendant)
// -----------------------------------------------------------------------------

/** Rank tiers a player advances through as they level up */
export const PLAYER_RANKS: PlayerRank[] = [
  {
    id: 'e-rank',
    name: 'E-Rank',
    minLevel: 1,
    description: 'Every journey starts here. You are building the habit of showing up — one small win at a time.',
    requirements: ['Create your profile', 'Complete your first quest'],
    rewards: ['Starter badge', '100 XP bonus'],
    unlocks: ['Daily quests', 'Habit tracking', 'Journal'],
    rankColor: '0 0% 65%',
    rankTheme: 'muted',
    rankAnimation: 'none',
    badge: { icon: 'shield', label: 'E' }
  },
  {
    id: 'd-rank',
    name: 'D-Rank',
    minLevel: 10,
    description: 'Consistency is taking shape. You complete your dailies more often than you skip them.',
    requirements: ['Reach level 10', 'Hold a 7-day streak'],
    rewards: ['D-Rank badge', '500 XP bonus'],
    unlocks: ['Focus timer presets', 'Weekly review'],
    rankColor: '142 71% 45%',
    rankTheme: 'secondary',
    rankAnimation: 'float',
    badge: { icon: 'shield', label: 'D' }
  },
  {
    id: 'c-rank',
    name: 'C-Rank',
    minLevel: 20,
    description: 'Reliable and disciplined. Your routines run without much willpower and your focus sessions are getting longer.',
    requirements: ['Reach level 20', 'Log 20 hours of focus'],
    rewards: ['C-Rank badge', 'Extra skill point', '1,500 XP bonus'],
    unlocks: ['Skill tree branches', 'Custom challenges'],
    rankColor: '199 89% 48%',
    rankTheme: 'primary',
    rankAnimation: 'pulse-border',
    badge: { icon: 'shield', label: 'C' }
  },
  {
    id: 'b-rank',
    name: 'B-Rank',
    minLevel: 35,
    description: 'Deep work is your default. You plan your week, protect your time and recover from setbacks quickly.',
    requirements: ['Reach level 35', 'Clear 10 challenges'],
    rewards: ['B-Rank badge', 'Exclusive title', '3,000 XP bonus'],
    unlocks: ['Advanced statistics', 'Rare rewards'],
    rankColor: '262 83% 58%',
    rankTheme: 'accent',
    rankAnimation: 'shimmer',
    badge: { icon: 'shield', label: 'B' }
  },
  {
    id: 'a-rank',
    name: 'A-Rank',
    minLevel: 50,
    description: 'Top performer. Your habits compound across every area of life and other people notice the change.',
    requirements: ['Reach level 50', 'Hold a 30-day streak'],
    rewards: ['A-Rank badge', 'Legendary title', '10,000 XP bonus'],
    unlocks: ['Elite challenges', 'Prestige preview'],
    rankColor: '330 81% 60%',
    rankTheme: 'destructive',
    rankAnimation: 'breathe',
    badge: { icon: 'shield', label: 'A' }
  },
  {
    id: 's-rank',
    name: 'S-Rank',
    minLevel: 65,
    description: 'Rare discipline. Months of consistent effort have turned ambitious goals into everyday routines.',
    requirements: ['Reach level 65', 'Complete 3 campaigns'],
    rewards: ['S-Rank badge', 'Mythic title', '50,000 XP bonus'],
    unlocks: ['Mythic rewards', 'Custom themes'],
    rankColor: '45 93% 47%',
    rankTheme: 'primary',
    rankAnimation: 'glow-pulse',
    badge: { icon: 'star', label: 'S' }
  },
  {
    id: 'ss-rank',
    name: 'SS-Rank',
    minLevel: 78,
    description: 'Beyond excellent. You set the standard others measure themselves against.',
    requirements: ['Reach level 78', 'Log 500 hours of focus'],
    rewards: ['SS-Rank badge', 'Transcendent title', '120,000 XP bonus'],
    unlocks: ['Prestige system', 'Master challenges'],
    rankColor: '25 95% 53%',
    rankTheme: 'accent',
    rankAnimation: 'float',
    badge: { icon: 'zap', label: 'SS' }
  },
  {
    id: 'sss-rank',
    name: 'SSS-Rank',
    minLevel: 88,
    description: 'Elite mastery. Your systems are so strong that progress feels inevitable.',
    requirements: ['Reach level 88', 'Hold a 100-day streak'],
    rewards: ['SSS-Rank badge', 'Immortal title', '300,000 XP bonus'],
    unlocks: ['Hall of fame', 'Exclusive frames'],
    rankColor: '0 84% 60%',
    rankTheme: 'destructive',
    rankAnimation: 'pulse-border',
    badge: { icon: 'flame', label: 'SSS' }
  },
  {
    id: 'paragon',
    name: 'Paragon',
    minLevel: 94,
    description: 'A model of balance. Every skill tree is growing and no area of your life is left behind.',
    requirements: ['Reach level 94', 'Reach level 10 in every skill tree'],
    rewards: ['Paragon crest', '1,000,000 XP bonus'],
    unlocks: ['Paragon aura', 'Legacy journal'],
    rankColor: '0 72% 51%',
    rankTheme: 'destructive',
    rankAnimation: 'shimmer',
    badge: { icon: 'trophy', label: 'PAR' }
  },
  {
    id: 'legend',
    name: 'Legend',
    minLevel: 98,
    description: 'Your story inspires others. Years of effort have become a legacy.',
    requirements: ['Reach level 98', 'Complete 10 campaigns'],
    rewards: ['Legend crown', '5,000,000 XP bonus'],
    unlocks: ['Legend title', 'Animated profile'],
    rankColor: '270 95% 60%',
    rankTheme: 'primary',
    rankAnimation: 'breathe',
    badge: { icon: 'crown', label: 'LGD' }
  },
  {
    id: 'ascendant',
    name: 'Ascendant',
    minLevel: 100,
    description: 'The summit. You have become the person you set out to be — and you keep climbing.',
    requirements: ['Reach level 100'],
    rewards: ['Ascendant authority', 'Every cosmetic unlocked'],
    unlocks: ['Prestige: start a new ascent'],
    rankColor: '45 100% 70%',
    rankTheme: 'primary',
    rankAnimation: 'glow-pulse',
    badge: { icon: 'sparkles', label: 'ASC' }
  }
]

// -----------------------------------------------------------------------------
// Class Tiers (Progression path)
// -----------------------------------------------------------------------------

/** Player class tiers unlocked through progression */
export const CLASS_TIERS = [
  { id: 'initiate', name: 'Initiate', minLevel: 1 },
  { id: 'apprentice', name: 'Apprentice', minLevel: 15 },
  { id: 'adept', name: 'Adept', minLevel: 30 },
  { id: 'elite', name: 'Elite', minLevel: 45 },
  { id: 'master', name: 'Master', minLevel: 60 },
  { id: 'grandmaster', name: 'Grandmaster', minLevel: 80 },
  { id: 'paragon', name: 'Paragon', minLevel: 95 },
  { id: 'ascendant', name: 'Ascendant', minLevel: 100 }
] as const


/**
 * SOLO LEVELING - Player Leveling Constants
 *
 * Static configuration for the player leveling system.
 * Level thresholds, rank tiers (E → Divine), and class tiers.
 *
 * All rank colors are defined in HSL format (without the hsl() wrapper)
 * to match the theme system. Never hardcode UI colors — everything
 * comes from this configuration.
 *
 * The XP curve base values are sourced from the global XP_CONFIG
 * in `@/config/app.config` to keep a single source of truth.
 */

import { XP_CONFIG } from '@/config/app.config'
import type { RankAnimation } from '@/modules/player/types'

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
// Player Ranks (E → Divine inspired by the Solo Leveling universe)
// -----------------------------------------------------------------------------

/** Rank tiers a player advances through as they level up */
export const PLAYER_RANKS = [
  {
    id: 'e-rank',
    name: 'E-Rank',
    minLevel: 1,
    description: 'The lowest hunter rank. Novices begin their journey here, learning the basics of combat and mana control.',
    requirements: ['Complete Awakening Ceremony', 'Survive first Gate encounter'],
    rewards: ['Basic Hunter License', 'Starter Weapon Skin', '100 XP Bonus'],
    unlocks: ['Daily Quests', 'Hunter Chat Access', 'Basic Inventory'],
    rankColor: '0 0% 65%',
    rankTheme: 'muted',
    rankAnimation: 'none' as RankAnimation,
    badge: { icon: 'shield', label: 'E' }
  },
  {
    id: 'd-rank',
    name: 'D-Rank',
    minLevel: 10,
    description: 'A recognized hunter capable of handling low-to-mid rank Gates. Reliable and steady.',
    requirements: ['Complete 10 D-Rank Gates', 'Reach Level 10'],
    rewards: ['D-Rank Badge', 'Rank Upgrade Title', '500 XP Bonus'],
    unlocks: ['D-Rank Gate Access', 'Team Formation', 'Basic Crafting'],
    rankColor: '142 71% 45%',
    rankTheme: 'secondary',
    rankAnimation: 'float' as RankAnimation,
    badge: { icon: 'shield', label: 'D' }
  },
  {
    id: 'c-rank',
    minLevel: 20,
    name: 'C-Rank',
    description: 'Skilled hunters trusted with mid-tier Gates. Known for tactical prowess and reliability.',
    requirements: ['Complete 8 C-Rank Gates', 'Reach Level 20'],
    rewards: ['C-Rank Badge', 'Advanced Skill Slot', '1,500 XP Bonus'],
    unlocks: ['C-Rank Gate Access', 'Skill Tree Expansion', 'Guild Recruitment'],
    rankColor: '199 89% 48%',
    rankTheme: 'primary',
    rankAnimation: 'pulse-border' as RankAnimation,
    badge: { icon: 'shield', label: 'C' }
  },
  {
    id: 'b-rank',
    name: 'B-Rank',
    minLevel: 35,
    description: 'Elite hunters capable of clearing high-rank Gates solo. Feared by lower-ranked monsters.',
    requirements: ['Complete 5 B-Rank Gates', 'Reach Level 35'],
    rewards: ['B-Rank Badge', 'Exclusive B-Rank Title', '3,000 XP Bonus'],
    unlocks: ['B-Rank Gate Access', 'Hunter Association Requests', 'Elite Dungeons'],
    rankColor: '262 83% 58%',
    rankTheme: 'accent',
    rankAnimation: 'shimmer' as RankAnimation,
    badge: { icon: 'shield', label: 'B' }
  },
  {
    id: 'a-rank',
    name: 'A-Rank',
    minLevel: 50,
    description: 'Top-tier hunters who are national assets. A single A-Rank hunter can turn the tide of a major Gate crisis.',
    requirements: ['Complete 3 A-Rank Gates', 'Reach Level 50'],
    rewards: ['A-Rank Badge', 'Legendary Title', '10,000 XP Bonus'],
    unlocks: ['A-Rank Gate Access', 'Association Quests', 'Shadow Army Command'],
    rankColor: '330 81% 60%',
    rankTheme: 'destructive',
    rankAnimation: 'breathe' as RankAnimation,
    badge: { icon: 'shield', label: 'A' }
  },
  {
    id: 's-rank',
    name: 'S-Rank',
    minLevel: 65,
    description: 'The highest rank attainable by mortals. S-Rank hunters are living legends, capable of destroying armies of monsters.',
    requirements: ['Complete 2 S-Rank Gates', 'Reach Level 65'],
    rewards: ['S-Rank Badge', 'Mythic Title', '50,000 XP Bonus'],
    unlocks: ['S-Rank Gate Access', 'National Defense Contracts', 'Shadow Monarch Legacy'],
    rankColor: '45 93% 47%',
    rankTheme: 'primary',
    rankAnimation: 'glow-pulse' as RankAnimation,
    badge: { icon: 'star', label: 'S' }
  },
  {
    id: 'ss-rank',
    name: 'SS-Rank',
    minLevel: 78,
    description: 'A rank beyond S. Only the most extraordinary hunters reach this level, wielding power that borders on the supernatural.',
    requirements: ['Complete 1 SS-Rank Gate', 'Reach Level 78'],
    rewards: ['SS-Rank Badge', 'Transcendent Title', '120,000 XP Bonus'],
    unlocks: ['SS-Rank Gate Access', 'Monarch-level Contracts', 'Dimension Rift Mastery'],
    rankColor: '25 95% 53%',
    rankTheme: 'accent',
    rankAnimation: 'float' as RankAnimation,
    badge: { icon: 'zap', label: 'SS' }
  },
  {
    id: 'sss-rank',
    name: 'SSS-Rank',
    minLevel: 88,
    description: 'The peak of mortal achievement. SSS-Rank hunters are considered national treasures and are deployed only in existential threats.',
    requirements: ['Complete 1 SSS-Rank Gate', 'Reach Level 88'],
    rewards: ['SSS-Rank Badge', 'Immortal Title', '300,000 XP Bonus'],
    unlocks: ['SSS-Rank Gate Access', 'Global Defense Council', 'Ancient Power Awakening'],
    rankColor: '0 84% 60%',
    rankTheme: 'destructive',
    rankAnimation: 'pulse-border' as RankAnimation,
    badge: { icon: 'flame', label: 'SSS' }
  },
  {
    id: 'national',
    name: 'National Level',
    minLevel: 94,
    description: 'Not just a hunter, but a symbol of the nation. National Level hunters possess power that can reshape battlefields.',
    requirements: ['Defeat a National-Level Threat', 'Reach Level 94'],
    rewards: ['National Level Certification', 'Nation-wide Influence', '1,000,000 XP Bonus'],
    unlocks: ['National Level Gates', 'Global Hunter Council Seat', 'Shadow Army General Command'],
    rankColor: '0 72% 51%',
    rankTheme: 'destructive',
    rankAnimation: 'shimmer' as RankAnimation,
    badge: { icon: 'trophy', label: 'NTL' }
  },
  {
    id: 'monarch',
    name: 'Monarch',
    minLevel: 98,
    description: 'A being who has transcended humanity. Monarchs command armies of shadows and possess power rivaling ancient gods.',
    requirements: ['Defeat a Monarch-level Enemy', 'Reach Level 98'],
    rewards: ['Monarch Crown', 'Shadow Army Access', '5,000,000 XP Bonus'],
    unlocks: ['Monarch Gates', 'Shadow Monarch Title', 'Reality Warping'],
    rankColor: '270 95% 60%',
    rankTheme: 'primary',
    rankAnimation: 'breathe' as RankAnimation,
    badge: { icon: 'crown', label: 'MON' }
  },
  {
    id: 'divine',
    name: 'Divine',
    minLevel: 100,
    description: 'The absolute pinnacle. Divine rank transcends all known limits. A being who has become one with the system itself.',
    requirements: ['Complete the System Integration', 'Reach Level 100'],
    rewards: ['Divine Authority', 'System Mastery', 'Unlimited Power'],
    unlocks: ['All Gates Unlocked', 'System Control Panel', 'Creator Status'],
    rankColor: '45 100% 70%',
    rankTheme: 'primary',
    rankAnimation: 'glow-pulse' as RankAnimation,
    badge: { icon: 'sparkles', label: 'DIV' }
  }
] as const

// -----------------------------------------------------------------------------
// Class Tiers (Progression path)
// -----------------------------------------------------------------------------

/** Player class tiers unlocked through progression */
export const CLASS_TIERS = [
  { id: 'awakened', name: 'Awakened', minLevel: 1 },
  { id: 'hunter', name: 'Hunter', minLevel: 15 },
  { id: 'veteran-hunter', name: 'Veteran Hunter', minLevel: 30 },
  { id: 'elite', name: 'Elite', minLevel: 45 },
  { id: 'master', name: 'Master', minLevel: 60 },
  { id: 'grandmaster', name: 'Grandmaster', minLevel: 80 },
  { id: 'monarch', name: 'Monarch', minLevel: 95 },
  { id: 'shadow-monarch', name: 'Shadow Monarch', minLevel: 100 }
] as const


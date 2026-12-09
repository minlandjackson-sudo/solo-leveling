/**
 * SOLO LEVELING - Player Module Types Barrel
 *
 * Central export point for all player-domain types.
 */

// Player
export type {
  PlayerClass,
  PlayerRank,
  PlayerStats,
  PlayerProfile,
  PlayerProfileFormData,
  PlayerGender,
  ProfileOption,
  PlayerUpdateEvent,
  RankAnimation,
  RankBadgeConfig
} from './player'
export {
  DEFAULT_PLAYER_STATS,
  DEFAULT_PROFILE_FORM,
  ageFromBirthday
} from './player'

// Leveling
export type {
  LevelInfo,
  RankInfo,
  PlayerRankLike,
  LevelUpEvent,
  PrestigeState,
  PrestigeEvent,
  PrestigeConfig,
  LevelHistoryEntry,
  Milestone,
  MilestoneCheckResult,
  LevelReward,
  RewardClaimResult,
  RewardType
} from './leveling'

// XP
export type {
  XPSource,
  XPTransaction,
  XPInput,
  XPResult,
  XPHistoryEntry,
  XPPeriodSummary,
  XPChangeEvent,
  XPStateData
} from './xp'

// Inventory
export type {
  ItemSlot,
  InventoryItem,
  InventoryState
} from './inventory'

// Achievements
export type {
  AchievementCategoryId,
  AchievementCategory,
  AchievementDifficulty,
  AchievementDifficultyInfo,
  AchievementRarity,
  AchievementRarityInfo,
  AchievementEventType,
  AchievementRequirement,
  AchievementDefinition,
  Achievement,
  AchievementProgress,
  AchievementState,
  AchievementUnlockEvent,
  AchievementProgressEvent
} from './achievements'

// Cosmetics
export type {
  CosmeticSlot,
  CosmeticRarity,
  CosmeticAsset,
  AvatarLoadout,
  CosmeticUnlocks,
  CosmeticProgress,
  CosmeticUpdateEvent
} from './cosmetic'
export {
  DEFAULT_AVATAR_LOADOUT
} from './cosmetic'


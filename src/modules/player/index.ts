/**
 * SOLO LEVELING - Player Module Barrel
 *
 * Central export point for the entire Player module.
 * Consumers can import from this barrel or drill into specific
 * sub-modules (e.g., '@/modules/player/types').
 *
 * @example
 * ```ts
 * // Import everything from the module
 * import { usePlayer, playerService, PLAYER_ROUTES } from '@/modules/player'
 * import type { PlayerProfile } from '@/modules/player'
 *
 * // Or drill into specific sub-modules
 * import type { LevelInfo } from '@/modules/player/types'
 * import { useLeveling } from '@/modules/player/hooks'
 * ```
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
export {
  MAX_LEVEL,
  XP_CURVE,
  BASE_XP,
  PLAYER_RANKS,
  CLASS_TIERS,
  XP_SOURCES,
  BASE_XP_MULTIPLIER,
  STREAK_XP_MULTIPLIER,
  DOUBLE_XP_MULTIPLIER,
  ITEM_SLOTS,
  ITEM_RARITIES,
  ITEM_CATEGORIES,
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_CATEGORY_MAP,
  ACHIEVEMENT_RARITIES,
  ACHIEVEMENT_RARITY_MAP,
  ACHIEVEMENT_DIFFICULTIES,
  ACHIEVEMENT_DIFFICULTY_MAP,
  DEFAULT_ACHIEVEMENTS,
  ACHIEVEMENT_DEFINITION_MAP,
  GENDER_OPTIONS,
  PROFILE_GENDER_OPTIONS,
  COUNTRY_OPTIONS,
  TIMEZONE_OPTIONS,
  LANGUAGE_OPTIONS,
  COUNTRY_MAP,
  TIMEZONE_MAP,
  GENDER_LABEL_MAP
} from './constants'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
export type {
  PlayerClass,
  PlayerRank,
  PlayerStats,
  PlayerProfile,
  PlayerProfileFormData,
  PlayerGender,
  ProfileOption,
  PlayerUpdateEvent,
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
  RewardType,
  RankAnimation,
  RankBadgeConfig,
   XPSource,
  XPTransaction,
  XPInput,
  XPResult,
  XPHistoryEntry,
  XPPeriodSummary,
  XPChangeEvent,
  XPStateData,
  ItemSlot,
  InventoryItem,
  InventoryState,
  Achievement,
  AchievementProgress,
  AchievementState,
  AchievementUnlockEvent,
  AchievementDefinition,
  AchievementCategoryId,
  AchievementCategory,
  AchievementDifficulty,
  AchievementDifficultyInfo,
  AchievementRarity,
  AchievementRarityInfo,
  AchievementEventType,
  AchievementRequirement,
  AchievementProgressEvent,
  CosmeticSlot,
  CosmeticRarity,
  CosmeticAsset,
  AvatarLoadout,
  CosmeticUnlocks,
  CosmeticProgress,
  CosmeticUpdateEvent
} from './types'
export {
  DEFAULT_PLAYER_STATS,
  DEFAULT_PROFILE_FORM,
  ageFromBirthday,
  DEFAULT_AVATAR_LOADOUT
} from './types'

// -----------------------------------------------------------------------------
// Utils
// -----------------------------------------------------------------------------
export {
  calculateLevelFromXP,
  xpForNextLevel,
  xpForLevel,
  totalXPForLevel,
  getPlayerRank,
  getPlayerClass,
  getNextRank,
  getNextClass,
  computeLevelProgress,
  formatXP,
  formatLevel,
  formatRank,
  formatProgress,
  isValidXPAmount,
  isValidLevel,
  isValidDisplayName,
  isValidUsername,
  isValidBio,
  isValidBirthday,
  isValidAge,
  isValidGender,
  isValidCountry,
  isValidTimezone,
  isValidLanguages,
  isValidText,
  isValidImage,
  validateProfileField,
  validateProfileForm,
  isProfileFormValid,
  PROFILE_LIMITS
} from './utils'
export type { ProfileFormErrors } from './utils'

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export {
  PlayerService,
  playerService,
  LevelingService,
  levelingService,
  XPService,
  xpService,
  playerSearchProvider,
  CosmeticService,
  cosmeticService,
  AchievementEngine,
  achievementEngine,
  AchievementEngineError,
  DuplicateAchievementError,
  AchievementNotFoundError
} from './services'

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------
export {
  usePlayerStore,
  useLevelingStore,
  useXPStore,
  useInventoryStore,
  useAchievementsStore,
  useCosmeticStore
} from './store'
export type {
  PlayerStore,
  LevelingStore,
  XPStore,
  InventoryStore,
  AchievementsStore,
  CosmeticStore
} from './store'

// -----------------------------------------------------------------------------
// Hooks
// -----------------------------------------------------------------------------
export {
  usePlayer,
  useLeveling,
  useLevelInfo,
  useRankInfo,
  usePrestige,
  useLevelHistory,
  useMilestones,
  useLevelRewards,
  useXP,
  useRecentTransactions,
  useInventory,
  useAchievements,
  useUnlockedAchievements,
  useAchievementProgress,
  useAchievementsByCategory,
  useCosmetics
} from './hooks'

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------
export {
  PlayerProfileCard,
  PlayerLevelBar,
  XPBar,
  XPHistory,
  LevelHistory,
  Milestones,
  PrestigePanel,
  LevelRewards,
  PlayerRankBadge,
  PlayerStatsGrid,
  AvatarPreview,
  AvatarCustomization,
  AchievementCard,
  AchievementCategorySection,
  AchievementsOverview
} from './components'
export type {
  PlayerProfileCardProps,
  PlayerLevelBarProps,
  XPBarProps,
  XPHistoryProps,
  LevelHistoryProps,
  MilestonesProps,
  PrestigePanelProps,
  LevelRewardsProps,
  PlayerRankBadgeProps,
  PlayerStatsGridProps,
  AvatarPreviewProps,
  AvatarCustomizationProps,
  AchievementCardProps,
  AchievementCategorySectionProps,
  AchievementsOverviewProps
} from './components'

// -----------------------------------------------------------------------------
// Routes
// -----------------------------------------------------------------------------
export { PLAYER_BASE_PATH, PLAYER_ROUTES, getPlayerRoutes } from './routes'
export type { RouteConfig } from './routes'

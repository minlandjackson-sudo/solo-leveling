/**
 * SOLO LEVELING - Configuration Layer Barrel Exports
 *
 * Central export point for the entire configuration infrastructure.
 * Import from this module rather than from individual files.
 *
 * @example
 * ```ts
 * import { configManager, useConfigValue, useFeatureFlag } from '@/config'
 * import type { ConfigKey, ConfigSnapshot } from '@/config'
 * ```
 */

// -----------------------------------------------------------------------------
// Config Manager (Central Service)
// -----------------------------------------------------------------------------
export { configManager, buildDefaultSnapshot } from './config-manager'

// -----------------------------------------------------------------------------
// Reactive Config Store
// -----------------------------------------------------------------------------
export {
  useConfigValue,
  useConfigSnapshot,
  getConfigSnapshot,
  getConfigValue,
  getConfigSource,
  setConfigSnapshot,
  patchConfigSnapshot,
  subscribeConfig,
  subscribeConfigKey
} from './config-store'

// -----------------------------------------------------------------------------
// Validation
// -----------------------------------------------------------------------------
export {
  validateAgainstEntry,
  validateValue,
  validateRuntimeConfigUpdate,
  validateString,
  validateNumber,
  validateInteger,
  validateBoolean,
  validateEnum,
  validateUrl,
  validateKeybind,
  VALIDATORS
} from './validation'

// -----------------------------------------------------------------------------
// Feature Flags
// -----------------------------------------------------------------------------
export {
  isFeatureEnabled,
  setFeatureFlag,
  setFeatureFlags,
  clearFeatureFlag,
  resetFeatureFlags,
  getAllFeatureFlags,
  getFlagOverrides,
  subscribeFeatureFlags,
  useFeatureFlag,
  useFeatureFlags,
  FEATURE_FLAG_DEFINITIONS
} from './feature-flags'

// -----------------------------------------------------------------------------
// Static Config Values
// -----------------------------------------------------------------------------
export {
  APP_CONFIG,
  WINDOW_CONFIG,
  DATABASE_CONFIG,
  AI_CONFIG,
  XP_CONFIG,
  FEATURE_FLAGS,
  STORAGE_PATHS
} from './app.config'
export type {
  AppConfig,
  WindowConfig,
  DatabaseConfig,
  AIConfig,
  XPConfig,
  FeatureFlags,
  StoragePaths
} from './app.config'

// -----------------------------------------------------------------------------
// Environment Config
// -----------------------------------------------------------------------------
export { env, aiConfig, dbConfig } from './env'
export type { Env, AIConfig as EnvAIConfig, DBConfig } from './env'

// -----------------------------------------------------------------------------
// Shared Config Types (re-exported for convenience)
// -----------------------------------------------------------------------------
export type {
  ConfigKey,
  ConfigEntry,
  ConfigSnapshot,
  ConfigSource,
  ConfigEnvironment,
  ConfigChangeEvent,
  ConfigUpdateResult,
  ConfigValidationResult,
  ConfigValidationIssue,
  ConfigValueKind,
  ConfigEntryRule,
  ConfigManagerStatus,
  ConfigUpdate
} from '@shared/config'
